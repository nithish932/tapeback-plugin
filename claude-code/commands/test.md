---
description: Run the selected tests from a brief's test plan and record the results
argument-hint: "[brief id or title]"
disable-model-invocation: true
allowed-tools: Bash(node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"), Bash(date +%Z), Bash(git remote get-url origin)
---

## Context

- Time zone: !`node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)" 2>/dev/null || date +%Z`
- Git remote: !`git remote get-url origin 2>/dev/null || echo none`
- My request: $ARGUMENTS

Pass the time zone as `timezone` to every Tapeback tool that takes one. If it isn't an IANA name like `Asia/Kolkata` (say it's `IST`, blank or "disabled by policy"), work it out from `$TZ`, `/etc/timezone` or `readlink /etc/localtime`, or ask me once. Pass the git remote as `repo` only when it isn't `none`. Outside a git repo, leave `repo` out and don't ask about it.

Start with `check_inbox` and handle what it returns (reminders to send, instructions I typed into a brief) as the `tapeback` skill describes. Follow that skill for the brief workflow.

## Do this

1. **Which brief.** Use the one I named. If my request is empty, use the brief we're building in this conversation, or the newest `in_progress` brief from `list_briefs` (with `repo` inside a repo). Re-read it with `get_brief`.
2. If it has no `testPlan`, propose one with `update_brief` (each with the "Done when" line it shows as `line`; tabs: e2e, unit, integration, evals, manual), set `recommended` and `selected` on what you suggest, and let me change the selection before you run anything.
3. **Run only the selected items.** Never run an item I unticked. E2E: drive Playwright, Maestro or a browser MCP. Manual "test it yourself" items: give me the steps and ask for the result.
4. Record each result with `testUpdates` (`status`: passed, failed, skipped or done, plus a short `result`), and what you saw under its "Done when" line with `lineUpdates` `proof`. For failures, show the cause and offer a fix.
