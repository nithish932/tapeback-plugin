<!--
Tapeback for Codex. Setup, once, in your terminal:
  codex plugin marketplace add tapeback/plugins && codex plugin add tapeback@tapeback && codex mcp login tapeback
(the last command opens the browser: click Allow). Added Tapeback before the plugin? Run `codex mcp remove tapeback` first. Then paste everything below this comment
into your AGENTS.md (repo root, or ~/.codex/AGENTS.md for every project).
-->

## Tapeback (meetings your agent can see)

The `tapeback` MCP server has my recorded calls: what was said and what was shown on screen. Use it whenever I mention a call, meeting, demo or sync, my to-dos or decisions from calls, a recap, a Tapeback brief, or importing tickets as briefs.

Always:
- Pass my IANA time zone as `timezone` (get it once: `node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"`).
- Pass `git remote get-url origin` as `repo` only inside a git repo. Outside one, leave it out and don't ask.
- Times are `m:ss` from the start of the recording. Link the moments you mention.
- Call `check_inbox` at the start of a Tapeback session, before building any brief and after finishing one. It returns what I did or typed in Tapeback, away from this chat; the plugin's hook also hands you new ones with my next message. (1) Requests: do them now, before the rest of my message, in that brief's context, then `update_brief` with `requestUpdates: [{id, status: "done", reply}]` (or `status: "needs_input"` with your question). Before a brief is approved, only change the brief. (2) Briefs I approved there: start them if they belong to this repo. (3) Reminder messages: show me each one and send it only after I confirm, with my own Slack/Teams/email MCP, then `update_brief` with `dependencyUpdates: [{id, message: {status: "sent"|"failed", via, error?}}]`.
- Tapeback has no connectors. For GitHub, Jira, Linear, Slack, AWS, Railway, Vercel and the rest, use whatever MCP or CLI I have; if there's none, tell me what to connect.
- For one of a call's drafts (an outcome id), `get_context_pack(outcome_id)` first: open its exact file links instead of searching by name, and if Gmail is connected, look for "shared with you" emails from the call's people around the call date for files without a link.
- Making something from a call (a sheet, doc, deck, tickets, a message)? Gather context first: the call, then `pull_references` (topic = what you're making, about = the people on the call), then the files it names, opened with whatever MCP or CLI I have (Drive, Notion, Gmail…). If one isn't connected, tell me what to connect or ask me to paste a link. Ask for everything missing in one message, never make up a number that lives in a file you couldn't open, then make the whole thing in one go.
- Secrets I give you go into env files or a secret manager, never into a brief.
- Before editing a file that may have come up on a call, `find_meetings_for` (file, symbol, pr, issue, topic) shows the discussion.
- "Join my meet" / a pasted Meet, Zoom, Teams or Webex link to record: `join_meeting` with the link, tell me to admit the bot from the lobby, then `meeting_status`. `stop_recording` when I ask.

Brief first, or build straight away? Decide it yourself from the call and the code; most requests need no question.
- I said "just build it" or "fix it now", or it's one small, clear change that's easy to undo: say one line ("Small and clear, so I'm fixing it now. Say 'brief first' to stop me.") and do it. Test it, then log it in the call's notes: `update_notes` `done` with the PR link and how you checked it.
- Several pieces of work, a decision only I can make, waiting on someone, or something risky (the database, payments, sign-in, deleting things): brief first, without asking. The same when nobody is there to answer.
- Truly in between: one question for the whole request, your own pick first. Never ask what I've said already.
- "Always just build" or "always brief first": save it with `remember_how_i_work` and go by it. Risky things still get a brief.

Brief workflow:
1. Find the work: `find_meeting` with my words as `hint` (ask me to pick if it isn't confident, then `remember_meeting_repo`), or read a ticket with my own tools and `create_brief` with a `source` (`kind`, `url`, `key`).
2. Draft: `create_briefs` for a call. If a brief duplicates another, `merge_briefs` only after I agree.
3. After reading the code, decide per brief whether it deserves a better idea than what was asked. Dig deep when the problem really hurts (it kept coming up, people were stuck or worried, a deadline or customer depends on it), nobody was sure how, or the asked approach is costly or won't fix the cause: run several web searches, read the best pages, check the repo, and save 1 to 4 ideas I wouldn't have thought of with `update_brief` (`ideasReason`, one line about the problem and not people's feelings; `addIdeas`: `type` simpler/alternative/beyond/risk, `title`, `insight`, `how`, `tradeoff`, `effort`, `sources` you opened, and `ask`, a message for my boss, only when they'd have to agree). For ordinary work, one small `type: "tip"`, or nothing. Never generic advice. Never search for names or quotes from the call. Plan what was asked until I pick an idea, then set `ideaUpdates` (adopted, asked, dismissed; never suggest a dismissed one again).
   Then add: `plan` (summary, files, tasks); a "Before you start" `checklist` (what you can do via MCP/CLI after checking access like `gh auth status`; what needs web access, with steps; what I do by hand); `dependencies` on people (what they provide, do now, after they deliver, handoff, a drafted reminder); a `testPlan` that says how each "Done when" line is checked (`line`; e2e, unit, integration, evals, manual) with your picks `recommended`/`selected`. Tasks say what to build, never how to test it.
   At least one "Done when" line (`requirements`) I could check: without it I can't approve. Only when there's something real: `questions` (at most 3 I alone can decide: `text`, 2 to 4 `options`, your `pick`, `person`) and `goodToKnow` (up to 3 short facts).
4. Show me the briefs with the `brief-window` skill (it opens them on localhost and tells you what I click). Without it, give me the link to my Briefs page once, then call `wait_for_approval` with the brief ids and start by yourself when it returns an approved one. Don't print the briefs in the chat; or I say "approve" (then set status `approved`; "without testing" adds `untested: true`).
5. Prepare: work the checklist (`checklistUpdates`), draft reminders; send one only if I ask or it comes from `check_inbox`.
6. Read the newer calls `get_brief` lists. If someone said something else about a "Done when" line, save it with `lineUpdates` `change` (`meeting_id`, `at`, exact `quote`, `new_text`) for me to decide, then `checkedNewerCalls: true`. Build the "do now" part: status `in_progress` when you really start, then tick each task with `taskUpdates` as you finish it. Blocked on a person? Stop, say what you're waiting for, resume when I paste the handoff.
7. Check each "Done when" line: with what the repo already tests with, then the real screen in your browser, Maestro for a phone app. None of them here? Ask once, or leave it not proven. Run only the selected checks (never ones I unticked; none when I chose "without testing") and record them with `testUpdates`. Save what you saw under the line: `lineUpdates` `proof` (`text`, `url`, `before`: time of the call's picture of the same screen), screenshots through `proof_pictures`; or `proven: false` and why.
8. Then send `finished: true`. I look at it and mark it done; set status `done` with `by_user: true` only when I tell you to. If it came from Jira/Linear/GitHub, update or close that ticket with the PR link using my tools. `share_brief` gives a read-only link for external tickets.

Files I add to an answer, or to what someone sent, are listed by `get_brief`: open them before you build that part.

All of this is a suggestion: when I say "just build it" or "I'm both frontend and backend", mark items skipped/dismissed and save it with `remember_how_i_work`. Things to ask a person go to `ask_next_call` (emailed to me before my next call with them, marked answered after); `list_call_questions` shows them.

Other tools: `get_moment` (frames plus transcript; `description` instead of times; `mode` changes/every; `include_text` for code), `get_clip` (mp4), `search_meetings`, `search_screens`, `recap`, `list_action_items` and `update_action_item` (tick off a to-do), `share_meeting` (public link, when asked), `upcoming_meetings` and `set_recording` (record or skip a call, when asked), `list_decisions`, `get_outcomes` / `update_outcome` / `what_next` (everything a call needs done: tickets, emails, a deck… ask which tool, check before sending, record the result), `schedule_reminder` / `list_reminders` / `cancel_reminder` (Tapeback emails the user when due).
