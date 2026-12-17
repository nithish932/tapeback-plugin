---
description: Make a shareable mp4 clip of part of a call
argument-hint: "[which call] [from-to]"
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

1. **Which call.** Use a meeting id if I gave one, else `find_meeting` with my words, plus `timezone` and `repo`. Ask me to pick if it isn't confident.
2. **Which range.** Use my `from` and `to` (`m:ss` from recording start). If my request is empty, use the moment we were just looking at in this conversation; if there isn't one, ask me for the range or a description (find it with `get_moment` and a `description`).
3. Call `get_clip` and give me the mp4 link plus a Markdown link I can paste into a PR, ticket or Slack.
