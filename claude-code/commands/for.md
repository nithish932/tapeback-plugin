---
description: Which calls discussed this file, symbol, PR, issue or topic
argument-hint: "[file | symbol | PR | issue | topic]"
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

1. Work out what my request names and call `find_meetings_for` with the matching field, plus `repo` (only inside a repo):
   - a path like `src/auth/session.ts` as `file`
   - a function, class or component name as `symbol`
   - `#123` or a pull request URL as `pr`
   - an issue key or URL (`ENG-42`, a GitHub issue) as `issue`
   - anything else as `topic`
2. If my request is empty, use the file we're working on in this conversation. If there isn't one, ask me (or offer the files changed on this branch, which you can list with git).
3. Show the moments newest first: the call, the time (`m:ss`), what was said, and a link. Offer to open any of them with `get_moment`.
