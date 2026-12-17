---
description: The decision log across my calls: what was decided, by whom, and what replaced it
argument-hint: "[topic] [person] [since]"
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

1. Call `list_decisions` with `timezone`, `repo` (only inside a repo), and whatever I gave: `topic`, `person`, `since`. If my request is empty, list recent decisions for this repo (or across all my calls outside a repo).
2. Pass `include_superseded: true` only if I ask for history or "what changed".
3. Group by topic, newest first: the decision, who made it, when, and a link to the moment. Flag decisions that conflict with the code in this repo if you notice any.
