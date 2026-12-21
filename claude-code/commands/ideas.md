---
description: Look for a better, simpler or unexpected way to do a brief, researched on the web and checked against this repo
argument-hint: "[brief id or title] [what to explore]"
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

1. **Which brief.** Use the one I named. If my request is empty, call `list_briefs` (with `repo` inside a repo): if one brief isn't done, take it, otherwise ask me which. Read it with `get_brief`, including ideas already there and the ones I dismissed.
2. **Dig deep**, as the skill's ideas reference describes: find the real goal, read the code this touches, run several web searches and open the best pages. I asked for this, so don't stop at a small tip. Never put names, customers or quotes from the call into a search.
3. **Save** what's worth it with `update_brief` (`ideasReason`, `addIdeas`), not repeating anything already on the brief.
4. **Show me** each one in a line or two, say which you'd pick and why, and say so if what we asked for is already the best way. Don't change the plan until I choose.
