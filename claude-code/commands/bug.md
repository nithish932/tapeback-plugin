---
description: Fix a bug from a call: watch the repro on screen, find the cause, brief it, fix it after approval
argument-hint: "[the bug] [which call] [from-to]"
disable-model-invocation: true
allowed-tools: Bash(node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"), Bash(date +%Z), Bash(git remote get-url origin), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/brief-window.mjs" *)
---

## Context

- Time zone: !`node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)" 2>/dev/null || date +%Z`
- Git remote: !`git remote get-url origin 2>/dev/null || echo none`
- My request: $ARGUMENTS

Pass the time zone as `timezone` to every Tapeback tool that takes one. If it isn't an IANA name like `Asia/Kolkata` (say it's `IST`, blank or "disabled by policy"), work it out from `$TZ`, `/etc/timezone` or `readlink /etc/localtime`, or ask me once. Pass the git remote as `repo` only when it isn't `none`. Outside a git repo, leave `repo` out and don't ask about it.

Start with `check_inbox` and handle what it returns (reminders to send, instructions I typed into a brief) as the `tapeback` skill describes. Follow that skill for the brief workflow.

## First: brief, or build straight away?

Decide it yourself as the skill's "Brief first, or build straight away" says. If I said "just do it", or it's one small, clear change that's easy to undo, say one line ("Small and clear, so I'm fixing it now. Say 'brief first' to stop me."), do it, test it, and log it in the call's notes. Several pieces, a decision only I can make, waiting on someone, or anything risky: brief first, without asking. Truly in between: one question, your pick first.

## Do this, for a brief

1. **Find the call.** If my request is empty, it means "the bug shown on my last call". Call `find_meeting` with my words as `hint`, plus `timezone` and `repo`. If it isn't confident, ask me to pick, then `remember_meeting_repo` (only inside a repo).
2. **Brief it.** Call `create_briefs` with `kind: "bug"` (plus `focus`, `from`, `to` if given). Watch the repro with `get_moment` using `mode: "every"` and `interval: 1` around the demo, and `include_text: true` for error messages and code.
3. **Find the cause** in this repo. Call `update_brief`: repro steps and likely cause in `plan.summary`, files in `plan.files`, fix steps in `plan.tasks`, plus the `checklist`, any `dependencies` and a `testPlan` tied to the "Done when" lines (`line`; recommend a regression test that reproduces the bug first).
4. **Wait for approval.** I approve it on the card that shows by itself, or on my Briefs page in Tapeback. In a terminal there are no cards: call `open_brief_window`, then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/brief-window.mjs" open <ticket>` in the background and end your turn; it opens the brief on localhost in my browser and wakes you when I approve, ask or type something (the skill says how). In T3 Code do the same: the script prints a link to put at the end of your reply. Without that tool, give me the link once and call `wait_for_approval`. Don't print the brief. Saying "approve" here works too.
5. **Fix it**: status `in_progress` when you really start, tick each task with `taskUpdates` as you finish it, run the selected tests, record them with `testUpdates`, prove each "Done when" line (`lineUpdates` `proof`; a screenshot of the fixed screen through `proof_pictures`, with `before` set to the repro's time), then `finished: true`: I mark it done myself. Offer a `get_clip` link of the repro for the PR description. If the bug came from a ticket, update it with my own tools.
