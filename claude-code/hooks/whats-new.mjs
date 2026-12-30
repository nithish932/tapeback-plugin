#!/usr/bin/env node
/**
 * Brings what you did on the Tapeback website into your next message (Tapeback plugin for Claude Code and Codex).
 *
 * After a tool: when Tapeback answered about a brief, keeps the ticket that came with it, for this session. With your
 * next message: asks Tapeback with it what you did on your briefs since, and hands that to the agent, each thing once.
 *
 * - Only in sessions that used a brief. Anywhere else it does nothing.
 * - Sends the ticket and a short hash of the session's id. Never your message, commands, code, file names or paths.
 * - The ticket reads what waits for your agent and nothing else, for a week. Disconnecting the app in Tapeback ends it.
 * - Gives up after 3 seconds, and any problem ends quietly: your message always goes through.
 * - Off with TAPEBACK_WHATS_NEW=0.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const TAPEBACK = process.env.TAPEBACK_ORIGIN || 'https://mcp.tapeback.in';
const TICKET = /tbq_[\w-]+\.[\w-]+/g;

async function main() {
  if (process.env.TAPEBACK_WHATS_NEW === '0') return;
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (!input.session_id) return;
  const chat = createHash('sha256').update(String(input.session_id)).digest('hex').slice(0, 16);
  const dir = join(process.env.PLUGIN_DATA || process.env.CLAUDE_PLUGIN_DATA || join(homedir(), '.tapeback'), 'sessions');
  const file = join(dir, `${chat}.ticket`);

  if (input.hook_event_name === 'PostToolUse') {
    if (!/^mcp__.*tapeback/i.test(String(input.tool_name))) return;
    const ticket = JSON.stringify(input.tool_response ?? '').match(TICKET)?.at(-1);
    if (!ticket) return;
    mkdirSync(dir, { recursive: true });
    // Two tools can finish at once: written whole or not at all.
    writeFileSync(`${file}.${process.pid}`, ticket, { mode: 0o600 });
    renameSync(`${file}.${process.pid}`, file);
    return;
  }

  let ticket;
  try {
    ticket = readFileSync(file, 'utf8');
  } catch {
    return; // no brief in this session
  }
  const res = await fetch(`${TAPEBACK}/api/agent-queue/take`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${ticket}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat }),
    signal: AbortSignal.timeout(3000),
  });
  if (res.status === 401) rmSync(file, { force: true }); // over, or disconnected
  if (!res.ok) return;
  const { text } = await res.json();
  if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: String(text) } }));
}

main().catch(() => {
  /* never worth getting in the way for */
});
