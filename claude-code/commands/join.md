---
description: Send Tapeback to a call that's happening now (not on your calendar)
argument-hint: "<meeting link> [name]"
disable-model-invocation: true
---

## Context

- My request: $ARGUMENTS

## Do this

1. **The link.** Take the Google Meet, Zoom, Teams or Webex link from my request. If there isn't one, ask me for it.
2. Call `join_meeting` with the link, and a `title` if I named the call.
3. Tell me in one line to admit the bot from the lobby if my call asks.
4. After about 20 seconds, call `meeting_status` once and tell me whether it's in. If it's still in the lobby, remind me to admit it.

Next time I can also add join@tapeback.in to the call ("Add people") without leaving it. Mention that once.
