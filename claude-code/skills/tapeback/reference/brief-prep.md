# Preparing a brief: checklist, people, tests, questions, proof

After the plan, add the parts below that this brief needs. Only "Done when" is required (at least one line before anyone can approve); leave out any part you have nothing real for. Fill them with `update_brief`, keep them short, and let the user change them in Tapeback or in chat. Always re-read the brief with `get_brief` before acting: the user may have unticked or edited items.

## "Before you start" checklist (`checklist`)

Group each item by who can do it:

1. **Agent can do it** (an MCP or CLI exists). Check access before you rely on it:
   - GitHub: `gh auth status`
   - Railway: `railway whoami`
   - AWS: `aws sts get-caller-identity`
   - Vercel: `vercel whoami`; Cloudflare: `wrangler whoami`
   - Never run a check that prints keys or tokens (for example `stripe config --list`)
   - An MCP (Jira, Linear, Sentry, Figma, Notion...): is it connected and authenticated in `/mcp`?
   If it's missing, offer to install the CLI or connect the MCP, and mark the item `needs_setup` until it works.
2. **Needs web access** (no MCP or CLI exists, like App Store Connect, Play Console, a registrar's DNS page, an OAuth consent screen): give exact click-by-click steps and what value to bring back.
3. **Do it yourself** (manual steps only the user can do: approve a purchase, get a key from a vendor, talk to legal): list them plainly.

Each item: `{group: "agent" | "web" | "manual", title, detail?, tool?, check?, setup?, status?, note?}`. Set `tool` to the service (`github`, `railway`, `aws`...) and Tapeback fills in a standard `check` and `setup` when it knows it. Record progress with `checklistUpdates: [{id, status, note?}]`, status `todo`, `ready`, `needs_setup`, `done` or `blocked`.

Secrets the user hands over (API keys, tokens, passwords) go into `.env` files that are git-ignored or into the right secret manager (Railway variables, Vercel env, AWS Secrets Manager, GitHub Actions secrets). Never write them into a brief, a checklist note, a handoff or a commit.

## Dependencies on people (`dependencies`)

One entry per person or team the work waits on:

- **Who**: name, and role if known ("Priya, backend").
- **What they need to provide**: an API contract, a design, credentials, a decision, a deploy.
- **Do now**: what you can build before they deliver (mocks, stubs, the UI against a fake response).
- **After they deliver**: what you'll finish once you have it.
- **Handoff**: what the user should paste back to you when it arrives (for example "the staging base URL and a test account").
- **Reminder message**: a short, friendly draft the user can send. Example: "Hi Priya, for the onboarding flow we discussed on Tuesday's call (12:40), could you share the `/invites` response shape? I can stub it until then."

Send a reminder only when the user asks in this chat. One queued from the board (it arrives through `check_inbox` after they clicked "Send via Slack") is shown to them first and sent only after they confirm. Use the user's own Slack, Teams or email MCP, then record it with `dependencyUpdates: [{id, message: {status: "sent" or "failed", via, error?}}]`. If there's no such MCP, show the draft and tell the user what to connect.

Each entry: `{person, role?, needs, doNow: [], after: [], status?, message?}`, where `message` is the reminder text (or `{text, channel}`), saved as a draft. Status is `waiting`, `delivered` or `done`.

When you're blocked on a person during the build, stop and say exactly what you're waiting for and from whom. When the user pastes the handoff, record it with `dependencyUpdates: [{id, handoff, status}]` and resume.

## How each line is checked (`testPlan`)

The brief shows each check under the "Done when" line it belongs to, so give it that line's id as `line`. A check that belongs to no line (the whole suite still passes) goes without one, and shows under "Also check". Don't repeat checks as tasks. Kinds (`tab`):

- **e2e**: you drive it with Playwright, Maestro or a browser MCP.
- **unit**: functions and components.
- **integration**: API routes, database, queues, third-party sandboxes.
- **evals**: for LLM features, a small set of inputs with expected qualities.
- **manual** ("test it yourself"): steps the user follows, with what they should see.

Each item: `{line?, tab, title, detail?, tool?, recommended?, selected?}`. `recommended` defaults to true and `selected` defaults to `recommended`, so set `recommended: false` on items you list but don't suggest. The user decides: they can tick or untick anything in Tapeback or in chat.

Rules:

- Use what the repo already tests with first, then the real screen in your browser, Maestro for a phone app. None of them here? Ask once, or leave the line not proven with the reason.
- `untested` on a brief: they want it built without testing. Run nothing.
- Run only items that are `selected`. Never run one the user unticked, even if you recommended it.
- For manual items, give the steps and ask the user for the result.
- Record each result with `testUpdates: [{id, status, result?}]`, status `pending`, `passed`, `failed`, `skipped` or `done`. Keep `result` to one or two lines (what failed and why, or the command you ran).
- A failed test means the brief isn't done. Fix it or tell the user what's blocking.

## "Done when" (`requirements`)

One line per thing anyone could check once it's built: "A declined card shows a message within 5 seconds", not "Add error handling". Each line remembers where it came from (the moment on the call, or that you added it), so keep the user's lines as they are and add your own below.

## "Your call" (`questions`)

At most 3 unanswered at once. Ask only when the answer changes what you build, only the user can decide, and the call and the code don't already say:

`questions: [{text: "What happens to packs people already bought?", options: ["Keep their price", "Turn them into free replays"], pick: "Keep their price", person: "Priya"}]`

2 to 4 options of a few words, your own choice as `pick`, and `person` only when someone else would know. The user taps one, types their own, or sends it to their next call with that person. No answer by the time they approve: go with your pick and say so.

## "Good to know" (`goodToKnow`)

Up to 3 short facts the user would want and doesn't have, usually found in the code: "The app and the server read the same catalog file, so one change covers both." Not a summary of the plan, not advice. Nothing worth saying: leave it out.

## Still true? (`lineUpdates` with `change`)

Calls keep happening. `get_brief` lists newer calls that might touch this brief. Read those before you build. If someone said something else about a "Done when" line, save it:

`lineUpdates: [{id, change: {meeting_id, at: "12:08", quote: "<their exact words>", new_text: "<the line as it would read>"}}]`

Tapeback checks the quote against the transcript. The user picks Keep or Change; you never change the line yourself. Build the other lines meanwhile. When you've read them, send `checkedNewerCalls: true`, also when nothing changed.

## Proof (`lineUpdates` with `proof`)

Before you send `finished: true`, show that each line works, and say how:

1. Run the thing. Tests, the app, the real page.
2. For anything on screen, take a screenshot of the part that shows the line (Playwright, the browser tool you have, the simulator). `proof_pictures` gives the exact command that sends the file. Only the app you built: no secrets, real customers' data or other windows.
3. `lineUpdates: [{id, proof: {text: "All 41 challenges match the catalog", url: "<PR or test run>", before: "34:38"}}]`. `before` is the time of the call's picture of the same screen; the two show side by side.
4. Couldn't show it? `proof: {proven: false, text: "No Stripe test key here"}`. A line with nothing shows as "Not proven". Never claim a check you didn't run.

Then `finished: true`. The user looks at it, can press "Test the rest", and marks it done; only they do (`status: "done", by_user: true` when they ask you to).

## Files they added (`attachments`)

`get_brief` lists pictures and documents under the answer or the person they belong to, each with a link that works for a while. Open them before you build that part. They aren't checked for passwords: if you see one, don't repeat it anywhere, and tell the user.
