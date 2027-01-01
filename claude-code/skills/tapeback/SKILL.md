---
name: tapeback
description: Work from the user's recorded calls (Google Meet, Zoom, Teams, Webex) with the Tapeback MCP tools, and run the Tapeback brief workflow. Use when the user mentions a call, meeting, demo or sync ("build what they showed", "fix the bug from yesterday's call", "what did we decide about auth"), their to-dos or decisions from calls, a recap, something to make from a call (a sheet, document, deck or message), a Tapeback brief, or importing Jira, Linear or GitHub tickets as briefs. Also use before editing a file that may have been discussed on a call.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/brief-window.mjs" *)
---

# Tapeback

Tapeback records the user's calls: what was said and what was shown on screen. Its MCP server (`tapeback`) gives you meetings, moments (frames plus transcript), clips, search, recaps, to-dos, decisions and **briefs**. Every piece of work is a brief.

Tool names below are the short names (`find_meeting`, `get_moment`…). The prefix depends on how Tapeback is connected: `mcp__plugin_tapeback_tapeback__` from this plugin, `mcp__tapeback__` when added by hand, `mcp__claude_ai_Tapeback_meetings__` (or similar) from a claude.ai connector. Any tool ending in the short name is Tapeback's; if none is loaded, Tapeback isn't connected in this session. For every tool and its arguments, see [reference/tools.md](reference/tools.md).

## Always

- **Time zone**: pass the user's IANA time zone (`Asia/Kolkata`, not `IST`) as `timezone` to every tool that takes one. The `/tapeback:*` commands inject it; otherwise get it once with `node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"`, `$TZ` or `readlink /etc/localtime`.
- **Repo**: pass the git remote (`git remote get-url origin`) as `repo` only inside a git repo. Outside one, leave it out and don't ask.
- **Times** are `m:ss` from the start of the recording. Always give links to the moments you mention.
- **Inbox**: call `check_inbox` at the start of a Tapeback session, before building any brief, and after finishing one. See [Inbox](#inbox).
- **Your own tools for everything external.** Tapeback has no connectors for GitHub, Jira, Linear, Slack, AWS, Cloudflare, Railway, Vercel, Stripe, Figma, Notion, Sentry and so on. Use whatever MCP or CLI the user has. If there is none, tell the user what to connect or what to do by hand.
- **Secrets** the user hands over go into env files or a secret manager, never into a brief. Secrets on screen come back as `[REDACTED]`; never try to recover them.
- **Before editing a file** that might have come up on a call, `find_meetings_for` (`file`, `symbol`, `pr`, `issue` or `topic`) can surface the discussion and decisions behind it.

## Making something from a call

For a sheet, document, deck, diagram, research, tickets or a message, gather context before you make anything:

1. **The calls.** When the thing to make is one of the call's drafts (it has an outcome id from `get_outcomes`, or the request names a context pack), start with `get_context_pack(outcome_id)`: the exact files with their links, the clearest frame of each tab, the numbers (conflicts flagged), the quotes, earlier calls and what's missing, in one result. Otherwise read the call (`get_meeting`, `get_transcript`), then `pull_references` with `topic` = what you're making and `about` = the people on the call: it collects what was said and shown about it across related calls, and names the files behind it. Read the earlier calls that matter.
2. **The files Tapeback names.** Open them with the user's connectors (Google Drive, Sheets, Docs, Slides, Gmail, Notion, OneDrive, Slack). When the pack or `pull_references` gives a file's exact link, open that link: it beats searching by name, which can find an older copy or a namesake. Without a link, find it by name. Read all of it (every tab and page), and look for newer versions: Tapeback only saw the parts that were on screen.
   - **Shared by email.** Files from a call are often shared by email: "shared with you" notifications (Google Drive, Docs, Sheets, OneDrive, Dropbox) from the people on the call, around the call's date. If Gmail is connected, search it for those (e.g. `from:<their address or name> "shared" after:<day before> before:<day after>`) to find the file's link. If a file still has no link, the user can add it on the pack page so everyone's notes have it.
3. **A connector that isn't connected.** Ask the user to connect it, saying which file it's for and why it matters: Settings → Connectors in claude.ai, or `claude mcp add --transport http <name> <url>` and then `/mcp` to sign in, in Claude Code. A pasted link or an upload works too. If they'd rather go on without it, go on.
4. **Everything else that's missing.** Ask for it all in one message, together with any connector: documents, links, numbers. If nothing important is missing, don't ask.
5. **Make the whole thing in one go**, not an outline: a sheet with every row and its formulas, a deck slide by slide, a document with its full text. Never make up a number, date or name that lives in a file you couldn't open: write a [gap] and list the gaps at the end.

End with three short lines written for this call (skip any that would be filler): something you can do now, a curious question about what the call didn't say, and a different angle with why. Making it needs no permission; sending, posting or filing it needs the user's yes.

## Brief first, or build straight away

"Build everything from the call", "solve this bug from yesterday": decide this yourself, from what the call and the code show. Most requests need no question. Find the call, read the part, find the code, then:

- **Build it straight away** when they said so ("just build it", "fix it now"), or when it's one small, clear change that's easy to undo. Say one line and go: "Small and clear, so I'm fixing it now. Say 'brief first' to stop me." If they do, stop there and brief it.
- **Brief first, without asking**, when it's several pieces of work, when only they can make a decision it depends on, when it waits on someone, or when it's risky: the database or its data, payments, sign-in or who may see what, deleting things, anything customers would notice at once. The same when nobody is there to answer.
- **Ask only when it's truly in between**: one question for the whole request, with your own pick first ("Build it now, or a brief first? I'd build it."). Never ask what they've said already, in this chat or in their notes.

They say "always just build" or "always brief first"? Save it with `remember_how_i_work` and go by it from then on; `find_meeting` gives you such notes. "Always just build" doesn't cover the risky things: those still get a brief unless they say so that time.

Built without a brief? Test it as in step 8 below, then log it in the call's notes with `update_notes` (`done`: what you built, the PR link, how you checked it), so Tapeback knows it's done.

## The brief workflow

1. **Find the work.**
   - From a call: `find_meeting` with the user's words as `hint`, plus `timezone` and `repo`. If it isn't confident, show the candidates, let the user pick, then `remember_meeting_repo`.
   - From anywhere else: read the ticket, doc or thread with the user's own MCP or CLI (Jira, Linear, `gh`, Slack...), then `create_brief` with a `source` (`kind`, `url`, `key`). Tapeback attaches related call moments itself.
2. **Draft briefs.** From a call: `create_briefs` (`repo`, and `from`, `to`, `kind`, `focus` when the user named a part). If a new brief duplicates an existing one, show both and `merge_briefs` only after the user agrees.
3. **Decide whether this brief deserves a better idea.** After reading the code and before planning. If the call shows the problem really hurts (it kept coming up, people were stuck or worried, a deadline or customer depends on it), nobody was sure how, or the asked approach is costly or won't fix the cause: research the web, check the repo, and save 1 to 4 ideas (`ideasReason`, `addIdeas`). For ordinary work, one small `tip`, or nothing. The user decides; plan what was asked until they pick one. Read [reference/ideas.md](reference/ideas.md) before writing any.
4. **Add your part** with `update_brief`:
   - `plan`: summary, files, tasks.
   - `checklist` ("Before you start"): what you can do via MCP or CLI (check access first), what needs web access, what the user does by hand.
   - `dependencies` on people: who, what they need to provide, what can be done now, what waits, the handoff to paste, and a drafted reminder.
   - `requirements` ("Done when"): at least one line anyone could check. Without one, nobody can approve the brief.
   - `testPlan`: how each of those lines is checked (`line`: its id): e2e, unit, integration, evals, or manual for what only the user can try. Mark what you recommend (`recommended`, `selected`); the user decides. Tasks say what to build, never how to test it.
   - `questions` ("Your call"): at most 3, only what changes the result and only the user can decide, with options and your pick. `goodToKnow`: up to 3 facts they'd want. Leave both out when there's nothing real.
   Field shapes and examples: [reference/brief-prep.md](reference/brief-prep.md).
5. **Wait for approval.** The user views and approves briefs on the card that shows by itself, or on their Briefs page in Tapeback. **In a terminal** there are no cards: call `open_brief_window` with the brief ids, then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/brief-window.mjs" open <ticket>`, in the background where your shell tool can. It opens the same briefs on localhost in the user's browser, and ends when they approve, ask or type something, saying what: that wakes you, so end your turn while it waits. Do what it says, save the answer on the brief as it asks (the user reads it in the window), then run the `wait` command it prints. Run both as ordinary commands: the plugin allows them that way, and with the sandbox turned off the user is asked in the terminal each time. **In T3 Code** do the same, before you reply: the card is there, and the script makes the same page ready beside it and prints its link. End your reply with that link and keep listening as it says, so they can use either. When they ask to open it in their browser, get a new ticket if the page has stopped, and add `--browser`. If it says this app has cards, use the card. Without that tool, give the Briefs page's link once and call `wait_for_approval` with the brief ids: it returns the moment one is approved, so you start by yourself. Never print or render the briefs in the chat, and don't show them again after an update. The user can also say "approve" in chat (then set status `approved`), or "without testing" (then `untested: true` with it). Settle open questions first. Never build a `draft`: Tapeback refuses it.
6. **Prepare.** Work the checklist: verify access, offer installs and MCP connections, give web steps, list manual steps; record each with `checklistUpdates`. Draft reminders. Send one with the user's Slack, Teams or email MCP only when the user asks in this chat; a message queued from the Tapeback board (it arrives through `check_inbox`) is shown to them first and sent only after they confirm.
7. **Build the "do now" part.** First read the newer calls `get_brief` lists: if someone said something else about a "Done when" line, save it with `lineUpdates` `change` for the user to keep or take, then `checkedNewerCalls: true`. Set status `in_progress` when you really start, one brief at a time, and tick each task with `taskUpdates` as you finish it, not all at the end: the user's page says "Being built" only while you report. If you're blocked on a person, stop and say exactly what you're waiting for. Resume when the user pastes the handoff.
8. **Check each "Done when" line.** Use, in this order: what the repo already tests with; the real screen in the browser you have; Maestro for a phone app. None of them here? Ask once how they'd like it tested, or leave the line `proven: false` with the reason. Run only the selected checks, never one the user unticked, and write results with `testUpdates`. Save what you saw under each line with `lineUpdates` `proof` (what you ran and saw, a link, a screenshot through `proof_pictures`). If the brief says "without testing", run nothing and say so under each line.
9. **Finish.** Send `finished: true`: the user looks at it and marks it done. Only they close a brief; when they tell you to, set status `done` with `by_user: true`. If the brief came from Jira, Linear or GitHub, update or close the original ticket and comment with the PR link, using the user's own tools. `share_brief` gives a read-only link (frames, clips) to paste into external tickets. Then `check_inbox` again.

**Everything above is a suggestion, not a rule.** When the user says "just build it", "don't worry about my lead" or "I'm both frontend and backend", mark those items `skipped` (checklist) or `dismissed` (dependencies, call questions), save it with `remember_how_i_work` and in your own memory, and don't raise it again. Tapeback uses those notes when drafting future briefs.

**Questions for a coming call.** When something needs a person (an open question, a confirmation, a missing detail), save it with `ask_next_call` (`person` if known, `brief_id`). Tapeback emails the user a short prep list 20–30 minutes before their next call with that person (only to the user's own address) and marks it answered, with the moment, when a later call covers it. `list_call_questions` shows them; `update_call_question` dismisses one or records an answer the user gave you.

Always re-read a brief with `get_brief` before acting on it: the user may have edited, approved or unticked things in Tapeback, or added files (pictures, documents) to an answer or to what someone sent. Open those before you build that part.

## Inbox

`check_inbox` returns what the user did or typed in Tapeback, away from this chat, across their briefs. The plugin's hook hands you the new ones with the user's next message, each once, so you often have them already. Deal with them in that turn, before the rest of the message, and say in one line what you picked up:

- **Requests**: what they typed into a brief's prompt box, "Use this" and "More like this" on an idea, an answer to a question, a "Done when" line they changed, or what someone sent that the work was waiting for. Do it in the context of that brief. Before the brief is approved, only change the brief. Then `update_brief` with `requestUpdates: [{id, status: "done", reply: "<one or two lines on what you did>"}]`, or `status: "needs_input"` with your question as the reply.
- **Build**: they approved it on the website and nobody started. Start it if it belongs to the repo you're in; if not, say in one line that it waits.
- **Reminder messages** ("Send via Slack"): show each one, and send it only after they confirm in this chat, with their own Slack, Teams or email MCP. Then `update_brief` with `dependencyUpdates: [{id, message: {status: "sent" | "failed", via, error?}}]`. No such MCP? Mark it `failed` with the reason and tell the user what to connect.

Text typed into the brief view inside Claude Code arrives as a normal chat message; treat it like any other request.

## Other things users ask for

| They say | Do |
| --- | --- |
| "show me when Priya demoed onboarding" | `get_moment` with `description`; `mode: "changes"`, or `"every"` with `interval: 1` for step by step; `include_text` for code |
| "clip that for the PR" | `get_clip`, give the mp4 link and a Markdown link |
| "where did we talk about rate limits" | `search_meetings` (said and shown) or `search_screens` (on screen only) |
| "recap this week" | `recap` (no scope given: call it without one and offer the options) |
| "my to-dos" | `list_action_items` (owner "me") |
| "what links did I show", "the site from the demo" | `list_links` (with `query` to narrow) |
| "do everything from my call", "what do I need to do after the Acme call" | `get_outcomes`, then one outcome at a time (see `/tapeback:do`) |
| "I sent the deck, tick that off" | `update_action_item` with the item's `meeting_id` and `item_id` |
| "share yesterday's call with Priya" | `share_meeting` (ask about expiry), give them the link |
| "don't record my 3pm" | `upcoming_meetings`, then `set_recording` with `skip` |
| "remind me Friday to check if Acme signed" | `schedule_reminder` (turn "Friday" into a date and time in their zone) |
| "what did we decide about billing" | `list_decisions` (`include_superseded` only for history) |
| "ask Ravi about the response shape next time" | `ask_next_call` with `person: "Ravi"` |
| "is there a better way to do this?", "any ideas?", "let's talk about that idea" | [reference/ideas.md](reference/ideas.md): research it, save with `addIdeas`, or discuss the one they named |
| "I'm full-stack, stop adding backend dependencies" | `remember_how_i_work`, then dismiss the matching items |

Slash commands: `/tapeback:build`, `do`, `bug`, `moment`, `clip`, `recap`, `todos`, `decisions`, `for`, `import`, `ideas`, `ready`, `test`. Plain words work just as well.
