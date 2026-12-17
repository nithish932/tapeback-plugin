---
description: Turn tickets from Jira, Linear, GitHub or anywhere into Tapeback briefs
argument-hint: "[ticket keys, URLs, or a query like: my open Jira issues]"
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

1. **Read the tickets with my own tools.** Tapeback has no connectors of its own. Use whatever MCP or CLI I have (Jira or Linear MCP, `gh issue view`, and so on). If my request is empty, check which ones are available and offer "my open, assigned tickets" from them. If nothing is connected, tell me what to connect (or ask me to paste the ticket).
2. **Create a brief per ticket** with `create_brief`: `title`, `kind`, `problem`, `requirements`, `source` (`kind`: jira, linear, github, slack, doc, manual or other, plus `url` and `key`), and `repo` (only inside a repo). Tapeback attaches related call moments on its own.
3. **Duplicates**: if a new brief looks like an existing one, show me both. Call `merge_briefs` (`keep_id`, `drop_id`) only after I agree.
4. Never copy secrets from a ticket into a brief.
5. Then continue with the brief workflow from the `tapeback` skill: plan, checklist, dependencies, test plan, and wait for my approval.
