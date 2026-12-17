---
description: My action items from calls, grouped by meeting
argument-hint: "[owner: me | anyone | a name] [since]"
disable-model-invocation: true
allowed-tools: Bash(node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"), Bash(date +%Z), Bash(git remote get-url origin)
---

## Context

- Time zone: !`node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)" 2>/dev/null || date +%Z`
- Git remote: !`git remote get-url origin 2>/dev/null || echo none`
- My request: $ARGUMENTS

Pass the time zone as `timezone` to every Tapeback tool that takes one. If it isn't an IANA name like `Asia/Kolkata` (say it's `IST`, blank or "disabled by policy"), work it out from `$TZ`, `/etc/timezone` or `readlink /etc/localtime`, or ask me once. Pass the git remote as `repo` only when it isn't `none`. Outside a git repo, leave `repo` out and don't ask about it.

If you haven't called `check_inbox` yet this session, call it and tell me in one line if anything is waiting. Offer to handle it after this.

## Do this

1. Call `list_action_items` with `owner` (default "me"), `status: "open"`, `timezone`, and `since` if I gave a date or phrase like "this week".
2. Group them by meeting, newest first, with who asked and a link to the moment. Point out anything overdue or blocking.
3. Offer to turn any of them into a brief with `create_briefs` (pass the item as `focus`), then follow the build workflow.
