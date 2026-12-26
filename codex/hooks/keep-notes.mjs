#!/usr/bin/env node
/**
 * Keeps the notes of a call up to date with the work done from it (Tapeback plugin for Claude Code and Codex).
 *
 * After a tool: remembers which calls the session used, and whether a commit or pull request came after. Before the
 * agent stops: if so, and nothing was logged yet, asks it once to add one line to that call's notes.
 *
 * - Once per piece of work (a call and a branch). Never twice in a row, never in a loop.
 * - Silent in sessions that used no call. Never stops or slows anyone: any problem here ends quietly.
 * - Sends nothing anywhere. It keeps call ids and short hashes in the plugin's own folder for two weeks: no commands,
 *   code, file names, paths or chat text.
 * - Off with TAPEBACK_KEEP_NOTES=0, or "Keep my notes up to date" in Tapeback's settings.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DAY = 24 * 3600_000;
const TAPEBACK = /^mcp__.*tapeback.*__([a-z_]+)$/i;
/** Looking for a call, or at many of them, isn't working from one. */
const LOOKING = /^(list_|search_|find_|what_|check_in|upcoming_|meeting_status|get_metrics|show_metrics|recap$)/;
/** Tapeback writes the line itself when these finish something. */
const FINISHED = new Set(['update_outcome', 'update_action_item']);
const CALL_ID = /(?:\/meetings\/|\/build\/|meeting_id[ "'\\:=]+)([\w-]{8,64})/g;
const COMMIT = /(^|[\s;&|(])git\s+(-\S+\s+(\S+\s+)?)*commit\b(?!.*--dry-run)/;
const OPEN_PR = /(^|[\s;&|(])(gh\s+pr\s+create|glab\s+mr\s+create)\b/;

const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const textOf = (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? ''));

/** What a tool call means for the session, as a change to what's remembered. `branch` names the piece of work. */
export function noticed(state, input, branch) {
  const tool = String(input.tool_name ?? '');
  const mine = TAPEBACK.exec(tool)?.[1];
  const said = textOf(input.tool_response);
  if (mine) {
    const failed = input.tool_response?.isError === true;
    const args = input.tool_input ?? {};
    if (mine === 'update_notes' && args.done) {
      if (/turned \\?"Keep my notes up to date\\?" off/.test(said)) return { ...state, off: true };
      if (failed) return state;
      return { ...state, pending: null, asked: [...new Set([...state.asked, ...pieces([args.meeting_id], branch())])] };
    }
    if (failed || LOOKING.test(mine)) return state;
    // The id it was asked for; for a brief or a draft, the one call its answer is about.
    const named = typeof args.meeting_id === 'string' ? [args.meeting_id] : [...new Set([...said.matchAll(CALL_ID)].map((m) => m[1]))];
    const calls = named.length === 1 ? [...new Set([...state.calls, named[0]])].slice(-20) : state.calls;
    const logged = FINISHED.has(mine) || (mine === 'update_brief' && args.status === 'done');
    return { ...state, calls, pending: logged ? null : state.pending };
  }
  if (!state.calls.length) return state;
  const command = typeof input.tool_input?.command === 'string' ? input.tool_input.command : '';
  const committed = COMMIT.test(command) || OPEN_PR.test(command);
  const opened = /create_(pull|merge)_request$/.test(tool);
  if (!committed && !opened) return state;
  // Codex also reports commands that failed.
  if (/nothing to commit|exit(ed with)?[ _]?code["':\s]+[1-9]|^(fatal|error):/im.test(said)) return state;
  return { ...state, pending: hash(branch()) };
}

const pieces = (calls, branch) => calls.filter(Boolean).map((c) => hash(`${c}|${hash(branch)}`));

/** What to say before the agent stops, or null to let it stop. */
export function before(state, input) {
  if (input.stop_hook_active || state.off || !state.pending || !state.calls.length) return { state, say: null };
  const fresh = state.calls.filter((c) => !state.asked.includes(hash(`${c}|${state.pending}`)));
  const next = { ...state, pending: null, asked: [...state.asked, ...fresh.map((c) => hash(`${c}|${state.pending}`))].slice(-200) };
  if (!fresh.length) return { state: next, say: null };
  const which = fresh.length === 1 ? `the call with meeting_id ${fresh[0]}` : `these calls: ${fresh.slice(-5).map((c) => `meeting_id ${c}`).join(', ')}`;
  return {
    state: next,
    say: `This session used ${which} and then committed or opened a pull request. If that work came from ${fresh.length === 1 ? 'the call' : 'one of them (only the one it is clearly from)'}, add one short line to the user's Tapeback notes with update_notes: \`done\` with what was finished and the link, no code or file paths. Add finishes_item_id only if it clearly finishes that to-do. If it isn't from a call, there is nothing to do. Then stop, without repeating your last answer.`,
  };
}

const EMPTY = { calls: [], pending: null, asked: [], off: false };

function main() {
  if (process.env.TAPEBACK_KEEP_NOTES === '0') return;
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (!input.session_id) return;
  const dir = join(process.env.PLUGIN_DATA || process.env.CLAUDE_PLUGIN_DATA || join(homedir(), '.tapeback'), 'sessions');
  const file = join(dir, `${hash(String(input.session_id))}.json`);
  let state = EMPTY;
  try {
    state = { ...EMPTY, ...JSON.parse(readFileSync(file, 'utf8')) };
  } catch {
    /* a new session */
  }
  // The branch it was done on, only as a hash.
  const branch = () => {
    try {
      return execFileSync('git', ['rev-parse', '--show-toplevel', '--abbrev-ref', 'HEAD'], { cwd: input.cwd, encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
      return 'none';
    }
  };
  const stopping = input.hook_event_name === 'Stop';
  const { state: next, say } = stopping ? before(state, input) : { state: noticed(state, input, branch), say: null };
  if (next !== state) {
    mkdirSync(dir, { recursive: true });
    // Two tools can finish at once: written whole or not at all.
    writeFileSync(`${file}.${process.pid}`, JSON.stringify(next));
    renameSync(`${file}.${process.pid}`, file);
  }
  if (!stopping) return;
  if (say) {
    // Codex goes on from a reason; Claude Code from added context, which it doesn't show as an error.
    const codex = Boolean(process.env.PLUGIN_ROOT) || 'turn_id' in input;
    process.stdout.write(JSON.stringify(codex ? { decision: 'block', reason: say } : { hookSpecificOutput: { hookEventName: 'Stop', additionalContext: say } }));
  }
  for (const f of readdirSync(dir)) if (Date.now() - statSync(join(dir, f)).mtimeMs > 14 * DAY) rmSync(join(dir, f), { force: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch {
    /* notes are never worth getting in the way for */
  }
}
