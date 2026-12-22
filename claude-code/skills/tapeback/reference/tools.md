# Tapeback tool cheat sheet

Short names: match any loaded tool ending in them (`mcp__plugin_tapeback_tapeback__…` from this plugin, `mcp__tapeback__…` from `claude mcp add`, `mcp__claude_ai_Tapeback_meetings__…` or similar from a claude.ai connector). Times are `m:ss` (or seconds) from the start of the recording. Dates are ISO (`2026-12-01`). `repo` is the git remote URL or `owner/name`; pass it only inside a git repo. `timezone` is IANA (`Asia/Kolkata`).

## Meetings

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `find_meeting` | `hint?` (user's words; empty = latest), `repo?`, `timezone?`, `limit?` | "my last call", "yesterday's sync with Priya". If it isn't confident, show candidates and ask |
| `remember_meeting_repo` | `meeting_id`, `repo` | After the user picks a meeting for this repo, so next time it's found directly |
| `list_meetings` | `limit?`, `since?` | Browse recent calls |
| `get_meeting` | `meeting_id` | Title, people, duration, summary, links |
| `get_transcript` | `meeting_id`, `from?`, `to?` | What was said, with speakers |

## Recording a call now

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `join_meeting` | `url`, `title?` | A call that isn't on the calendar: only when the user asks and gives the link. Then tell them to admit the bot from the lobby |
| `meeting_status` | `meeting_id?` | Joining, waiting in the lobby, recording or done (no id: the current live call) |
| `stop_recording` | `meeting_id` | Make the bot leave; only when asked |
| `upcoming_meetings` | `limit?` | Upcoming calendar and invite meetings, and whether each will be recorded |
| `set_recording` | `meeting_id`, `record` (`record`, `skip`, `default`) | "Don't record my 3pm", "make sure you join the board call"; only when asked |

Without an agent, the user can invite join@tapeback.in from the call ("Add people") or forward the invite there.

## Moments and clips

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `get_moment` | `meeting_id`, `from?`/`to?` or `description?`, `mode` (`changes` default, `every`, `count`), `interval?` (seconds, for `every`), `count?`, `detail` (`normal`, `high`), `include_text?`, `images?` (`false` = text only) | Frames of the screen plus transcript. `every` + `interval: 1` for step by step; `include_text` for code, errors, slides (cheaper than images); `images: false` for just the text; `high` for small text. If the result says "More", call again from there |
| `get_clip` | `meeting_id`, `from`, `to` | An mp4 link for people (PRs, tickets, Slack) |

## Search

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `search_meetings` | `query`, `person?`, `since?`, `until?`, `platform?`, `meeting_id?`, `limit?` | What was said and shown, by meaning and keywords. Each hit is marked said or shown |
| `search_screens` | `query`, `kind?` (slides, code, terminal, web_app, ...), `person?`, `since?`, `until?`, `meeting_id?`, `images?`, `limit?` | Only what was on screen, with frames. Empty? It says whether the call's screens are fully indexed |
| `list_links` | `meeting_id`, `query?`, `limit?` | Every web address shown on screen in a call, once each, with when it first appeared and a link to that moment |
| `find_meetings_for` | `file?`, `symbol?`, `pr?`, `issue?`, `topic?`, `repo?` | Which calls discussed this file, symbol, PR, issue or topic. Returns moments. Good before editing a file |
| `list_decisions` | `repo?`, `topic?`, `person?`, `since?`, `include_superseded?` | The decision log across calls |

## Recaps and to-dos

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `recap` | `scope?` (`last_call`, `meeting`, `today`, `this_week`, `since_last_recap`, `range`, `person`, `repo`), `depth` (`tldr`, `full`, `decisions_todos`), `focus?` (`decisions`, `action_items`, `questions`, `topics`), `meeting_id?`, `from?`/`to?` (dates), `person?`, `repo?`, `timezone?` | No scope from the user: call it without one and offer the options |
| `list_action_items` | `owner` (`me` default, `anyone`, a name), `status` (`open`, `done`, `all`), `since?`, `meeting_id?`, `repo?`, `limit?` | To-dos from calls, each with its `item_id` |
| `update_action_item` | `meeting_id`, `item_id`, `done` (default `true`; `false` reopens) | "I sent the deck, tick it off" |
| `share_meeting` | `meeting_id`, `expires_in_days?` (1, 7, 30), `revoke?` | A public read-only link to a recording; only when asked |

Dates in results are in the user's time zone (saved from the web app, or the `timezone` you pass to `find_meeting`/`recap`).

## Briefs

Statuses: `draft` -> `approved` -> `in_progress` -> `done`. Set `approved` only when the user says so in chat; otherwise check `get_brief` for approval given in Tapeback.

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `create_briefs` | `meeting_id`, `repo?`, `from?`, `to?`, `kind` (`feature`, `bug`, `any`), `focus?` | Draft briefs from a call |
| `create_brief` | `title`, `kind`, `problem`, `requirements?`, `source` (`kind`: call, jira, linear, github, slack, doc, manual, other; `url?`, `key?`), `repo?`, `meeting_id?` | A brief from anywhere (a Jira issue read through the user's own Jira MCP, a Slack thread, a doc). Tapeback attaches related call moments |
| `get_brief` | `brief_id` | Latest version with the user's edits, approval, frames, clips. Re-read before acting |
| `list_briefs` | `status?`, `meeting_id?`, `repo?` | "What's approved and not built yet?" |
| `update_brief` | `brief_id`, plus any of the fields below | Plan, readiness, people, tests, progress |
| `merge_briefs` | `keep_id`, `drop_id` | Only after the user agrees one duplicates the other |
| `share_brief` | `brief_id`, `revoke?` | A public read-only link (frames, clips) to paste into external tickets; `revoke: true` turns it off |
| `check_inbox` | none | Reminder messages and brief instructions queued from the Tapeback web board |
| `ask_next_call` | `text`, `person?`, `brief_id?` | Save something to ask at a coming call; emailed to the user before the next call with that person, marked answered after |
| `list_call_questions` | `status?` (`open`, `answered`, `dismissed`), `person?`, `brief_id?` | Questions for coming calls, with answers and links once a call covers them |
| `update_call_question` | `id`, `status?`, `answer?`, `text?` | Dismiss a question, record an answer, or reword it |
| `remember_how_i_work` | `note?`, `forget?` | Save how the user works ("I'm full-stack"); used when drafting briefs. No note = list; `forget: true` removes |

### `update_brief` fields

| Field | Shape |
| --- | --- |
| `title`, `kind` (`feature`, `bug`), `problem`, `requirements[]`, `openQuestions[]` | Refine the brief |
| `plan` | `{summary, files[], tasks[{id?, text, done?}]}`. `tasks` replaces the list: keep task ids to keep tasks |
| `taskUpdates` | `[{id, done}]` |
| `status` | `draft`, `approved`, `in_progress`, `done` |
| `checklist` / `checklistUpdates` | Items `{group: agent/web/manual, title, detail?, tool?, check?, setup?, status?, note?}`, then `[{id, status, note?}]` with status `todo`, `ready`, `needs_setup`, `done`, `blocked`, `skipped` |
| `dependencies` / `dependencyUpdates` | People `{person, role?, needs, doNow[], after[], status?, message?}`, then `[{id, status?, handoff?, message?}]` with status `waiting`, `delivered`, `done`, `dismissed`. After sending a reminder: `message: {status: "sent" or "failed", via, error?}` |
| `testPlan` / `testUpdates` | Items `{tab: e2e/unit/integration/evals/manual, title, detail?, tool?, recommended?, selected?}`, then `[{id, selected?, status, result?}]` with status `pending`, `passed`, `failed`, `skipped`, `done` |
| `addIdeas` / `ideaUpdates` | Adds ideas `{type: tip/simpler/alternative/beyond/risk, title, insight, how[]?, tradeoff?, effort?: S/M/L, ask?, sources[{title?, url}]?}`, then `[{id, status}]` with status `new`, `adopted`, `asked`, `dismissed`. When and how: [ideas.md](ideas.md) |
| `ideasReason` | One line on why you looked deeper on this brief |
| `source` | `{kind, url?, key?, title?}`: where the brief came from |
| `requestUpdates` | `[{id, status: "done" or "needs_input", reply}]` for instructions from `check_inbox` |

What to put in `checklist`, `dependencies` and `testPlan`: [brief-prep.md](brief-prep.md).

## Resources and prompts

- `tapeback://briefs/{id}/view`: an HTML view of a brief. Render it if you can show HTML; otherwise show text and the review link.
- The server's own prompts (`/mcp__tapeback__build`, `bug`, `moment`, `clip`, `recap`, `todos`, `for`, `decisions`, `import`, `ideas`, `ready`, `test`, `join`) still work. The plugin's `/tapeback:*` commands do the same with the time zone and repo filled in.

## Outcomes

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `get_outcomes` | `meeting_id` | Everything a call needs done (build work, tickets, emails, messages, CRM, deck, diagram, doc, sheet, meeting, reminder, research) with drafts, tool options (`known` = used last time) and what's missing |
| `update_outcome` | `outcome_id`, `status?`, `via?` (the tool used), `links?`, `note?`, `items?` (`item_id`, `status`, `link`, `edits`) | After the user finishes or skips part of it; `via` teaches Tapeback their tools |
| `what_next` | `limit?` | Open outcomes across recent calls |

Ask which tool to use, check before sending or creating anything, and never claim something was sent that wasn't.

## Reminders

| Tool | Arguments | Use it for |
| --- | --- | --- |
| `schedule_reminder` | `text`, `when` (`YYYY-MM-DD HH:mm` in the user's zone, or ISO with offset), `timezone?`, `for_person?`, `message?`, `meeting_id?`, `outcome_id?`, `item_id?` | "Remind me Friday…": Tapeback emails the user then. Turn relative days into a date first |
| `list_reminders` | `status?` (`scheduled`, `sent`, `all`) | What's coming up |
| `cancel_reminder` | `reminder_id` | When the user asks |

