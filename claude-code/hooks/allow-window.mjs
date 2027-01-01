#!/usr/bin/env node
/**
 * Lets Claude Code keep listening to the brief window without asking again (Tapeback plugin for Claude Code).
 *
 * The skill may run brief-window.mjs, but only in the turn it was loaded. A click in the window starts a new turn, so
 * the next `wait` would stop at a question in the terminal while the user is looking at the browser.
 *
 * Says yes to this plugin's own script, opening or waiting, and to nothing else. Everything else is asked as always,
 * and a deny rule still wins.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// As Claude Code names the folder, and as it is on disk: they differ when ~/.claude is a link.
const ROOTS = [process.env.CLAUDE_PLUGIN_ROOT, dirname(dirname(fileURLToPath(import.meta.url)))].filter(Boolean);
const STARTS = ROOTS.map((r) => join(r, 'scripts', 'brief-window.mjs')).flatMap((s) => [`node "${s}" `, `node ${s} `]);
const WHAT = /^(open tbw_[\w-]+\.[\w-]+( --(anyway|browser))?|wait http:\/\/(localhost|127\.0\.0\.1):\d{1,5}\/[\w-]+)$/;

export function ours(input) {
  const { command, dangerouslyDisableSandbox } = input?.tool_input ?? {};
  if (input?.tool_name !== 'Bash' || typeof command !== 'string' || dangerouslyDisableSandbox) return false;
  const start = STARTS.find((s) => command.startsWith(s));
  return !!start && !/[\r\n]/.test(command) && WHAT.test(command.slice(start.length));
}

try {
  if (ours(JSON.parse(readFileSync(0, 'utf8')))) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PermissionRequest', decision: { behavior: 'allow' } } }));
} catch {
  // Not readable: Claude Code asks, as it would without this.
}
