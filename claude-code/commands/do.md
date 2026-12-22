---
description: Do everything from a call: tickets, emails, a deck, CRM updates, build work, one at a time with your tools
argument-hint: "[which call]"
disable-model-invocation: true
allowed-tools: Bash(node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"), Bash(date +%Z)
---

## Context

- Time zone: !`node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)" 2>/dev/null || date +%Z`
- Which call: $ARGUMENTS

## Do this

1. Find the call with `find_meeting` (my words as `hint`, or "my last call"; pass `timezone`). If it isn't confident, show the candidates and ask me to pick.
2. Call `get_outcomes` with its `meeting_id`. Show the outcomes as a short numbered list and say how many are done.
3. Go one outcome at a time:
   - Build work: follow the `tapeback` skill's brief workflow (plan, my approval, then build).
   - Anything else: ask which tool to use. Offer the one Tapeback says I used last time first; otherwise name the options it lists ("Jira, Linear, Asana or ClickUp, or another tool you use?"). If you don't have that tool connected, say what to connect, or give me the draft to copy.
   - If the outcome lists something missing (a file, an address, a project), ask me for it and say how I can give it.
   - Check with me before sending, posting or creating anything. When it's done, `update_outcome` with status done, the tool in `via`, and links.
4. At most 3 questions per message. When there's something worth saying, add one curious question about the call, or one different way to get the same result.
5. When this call is done, check `what_next` and offer the next open outcome.
