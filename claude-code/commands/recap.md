---
description: Recap my calls: a TL;DR, a walkthrough, or just decisions and to-dos
argument-hint: "[scope] [depth] [focus]"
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

1. If my request is empty, call `recap` without `scope` (with `timezone`) and offer me the options:
   - Scope: last call, a specific call, today, this week, since my last recap, a date range, calls with a person, calls about this repo
   - Depth: 2-minute TL;DR, full walkthrough, just decisions and to-dos
   - Focus (optional): decisions, action items, open questions, topics
2. Otherwise map my words to `scope`, `depth` and `focus`, and call `recap` with `timezone` (and `repo` for "this repo", only inside a repo).
3. Write the recap in your own words: what happened, what matters, links to the moments, and end with what I need to do. If you can show HTML, also show the visual recap.
