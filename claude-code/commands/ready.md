---
description: Get approved briefs ready to build: access, installs, people, reminders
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

1. **Which briefs.** Use the brief I named. If my request is empty, call `list_briefs` with `status: "approved"` (and `repo` inside a repo) and take those not built yet. Re-read each with `get_brief`.
2. **Go through the "Before you start" checklist** (add one with `update_brief` if it's missing):
   - Agent can do it: check access first (`gh auth status`, `railway whoami`, `aws sts get-caller-identity`, is the MCP connected?). Offer to install or connect what's missing.
   - Needs web access (no MCP or CLI exists, like App Store Connect or Play Console): give me the exact steps.
   - Do it yourself: list my manual steps.
   Record each item with `checklistUpdates` (`todo`, `ready`, `needs_setup`, `done`, `blocked`, plus a short `note`).
3. **People**: for each dependency, say what they need to provide, what can be done now and what waits for them. Draft the reminder; send it with my Slack, Teams or email MCP only if I ask (or it's queued in `check_inbox`), and record it with `dependencyUpdates`.
4. Secrets I hand over go into env files or a secret manager, never into the brief.
5. End with a short status: ready to build, or exactly what is still blocking.
