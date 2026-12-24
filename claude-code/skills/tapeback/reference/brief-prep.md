# Preparing a brief: checklist, people, tests

After the plan, every brief gets three more parts. Fill them with `update_brief`, keep them short, and let the user change them in Tapeback or in chat. Always re-read the brief with `get_brief` before acting: the user may have unticked or edited items.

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

## Testing plan (`testPlan`)

Propose items in these tabs:

- **e2e**: you drive it with Playwright, Maestro or a browser MCP.
- **unit**: functions and components.
- **integration**: API routes, database, queues, third-party sandboxes.
- **evals**: for LLM features, a small set of inputs with expected qualities.
- **manual** ("test it yourself"): steps the user follows, with what they should see.

Each item: `{tab, title, detail?, tool?, recommended?, selected?}`. `recommended` defaults to true and `selected` defaults to `recommended`, so set `recommended: false` on items you list but don't suggest. The user decides: they can tick or untick anything in Tapeback or in chat.

Rules:

- Run only items that are `selected`. Never run one the user unticked, even if you recommended it.
- For manual items, give the steps and ask the user for the result.
- Record each result with `testUpdates: [{id, status, result?}]`, status `pending`, `passed`, `failed`, `skipped` or `done`. Keep `result` to one or two lines (what failed and why, or the command you ran).
- A failed test means the brief isn't done. Fix it or tell the user what's blocking.
