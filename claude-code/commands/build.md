---
description: Build from a call: find the meeting, draft briefs, plan, get my approval, then build
argument-hint: "[what to build] [which call] [from-to]"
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

Decide it yourself as the skill's "Brief first, or build straight away" says. If I said "just do it", or it's one small, clear change that's easy to undo, say one line ("Small and clear, so I'm building it now. Say 'brief first' to stop me."), do it, test it, and log it in the call's notes. Several pieces, a decision only I can make, waiting on someone, or anything risky: brief first, without asking. Truly in between: one question, your pick first.

## Do this, for a brief

1. **Find the work.** If my request is empty, it means "build everything from my last call that belongs in this repo". Call `find_meeting` with my words as `hint` (or "my last call"), plus `timezone` and `repo`. If it isn't confident, show the candidates and ask me to pick, then call `remember_meeting_repo` (only inside a repo).
2. **Draft briefs.** Call `create_briefs` for that meeting with `repo`, and `focus`, `from`, `to` if I named a part of the call. Use `get_moment` when you need to see exactly what was on screen.
3. **Add your part** to each brief with `update_brief`, after reading the relevant code. First decide, per brief, whether it deserves a better idea than what was asked: researched ideas when the problem really hurts or the approach is doubtful, one small tip for ordinary work, or none (the skill's ideas reference). Then: `plan` (summary, files, tasks), the "Before you start" `checklist`, `dependencies` on people, at least one "Done when" line I could check, and a `testPlan` that says how each line is checked (`line`), with your recommended items selected and no testing steps in the tasks. Add `questions` (at most 3) or `goodToKnow` only when there's something real. See the skill's brief-prep reference.
4. **Wait for approval.** I view and approve briefs on the card that shows by itself, or on my Briefs page in Tapeback. In a terminal there are no cards: call `open_brief_window`, then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/brief-window.mjs" open <ticket>` in the background and end your turn; it opens them on localhost in my browser and wakes you when I approve, ask or type something (the skill says how). In T3 Code do the same: the script prints a link to put at the end of your reply. Without that tool, give me the page's link once and call `wait_for_approval` with the brief ids. Don't print or render the briefs in the chat, and don't show them again after an update. Start by yourself on the approved ones, or when I say "approve" (then set status `approved`). Answer open questions with me first.
5. **Prepare**: work through the checklist (check access, offer installs and connections), and draft reminders for people. Send a reminder only if I ask or it shows up in `check_inbox`.
6. **Build** approved briefs one at a time, after checking the newer calls `get_brief` lists: status `in_progress` when you really start, and tick each task with `taskUpdates` as you finish it, because my page says "Being built" only while you report. If a step is blocked on a person, stop and tell me what you're waiting for. Resume when I paste their handoff.
7. **Check each "Done when" line** with the selected tests only (none when I chose "without testing"), write results with `testUpdates`, and save what you saw under the line (`lineUpdates` `proof`, screenshots through `proof_pictures`), or that it isn't proven and why.
8. **Finish**: send `finished: true`. I look at it and mark it done myself. If the brief came from Jira, Linear or GitHub, update or close that ticket with my own tools and comment with the PR link. Then call `check_inbox` again.
