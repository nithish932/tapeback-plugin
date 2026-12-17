---
description: See a moment from a call: frames of the screen plus what was said
argument-hint: "[which call] [from-to, or describe the moment]"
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

1. **Which call.** Use a meeting id if I gave one. Otherwise call `find_meeting` with my words (or "my last call" if my request is empty), plus `timezone` and `repo`. Ask me to pick if it isn't confident.
2. **Get the moment** with `get_moment`. Times are `m:ss` from the start of the recording. If I described the moment instead of giving times, pass my words as `description`. With no request at all, show the distinct screens of the last call with `mode: "changes"` and ask which part to open.
3. Pick the density: `mode: "changes"` (one frame per screen, default) or `mode: "every"` with `interval: 1` if I want every second. Add `include_text: true` for code or slides, `detail: "high"` for small text. If the result says "More", keep going.
4. Tell me what was said and shown, with links to the moments.
