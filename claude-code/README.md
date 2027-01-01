# Tapeback for Claude Code

Your AI was on the call. This plugin connects Claude Code to [Tapeback](https://tapeback.in), call context for AI agents: everything said and shown on your Google Meet, Zoom, Teams and Webex calls. It adds:

- the Tapeback MCP server (`https://mcp.tapeback.in/mcp`, OAuth sign-in),
- short `/tapeback:*` commands that fill in your time zone and repo for you,
- a `tapeback` skill that teaches Claude the brief workflow: find the work, draft briefs, plan, get your approval, prepare, build, test, close the ticket,
- a small hook that keeps your call notes up to date with the work you did from them,
- a small hook that brings what you did on a brief on the website into your next message.

## Install

In Claude Code:

```
/plugin marketplace add tapeback/plugins
/plugin install tapeback@tapeback
```

Or from your shell, sign-in included (it opens your browser):

```
claude plugin marketplace add tapeback/plugins
claude plugin install tapeback@tapeback
claude mcp login plugin:tapeback:tapeback
```

Then run `/mcp`, pick `plugin:tapeback:tapeback`, choose Authenticate and click Allow in the browser. Tokens refresh on their own after that.

## Updates

Turn on auto-update so new commands and fixes arrive on their own: run `/plugin`, open **Marketplaces**, pick **tapeback**, choose **Enable auto-update**. Claude Code leaves it off for marketplaces outside its own.

To update by hand: `claude plugin update tapeback@tapeback`, then `/reload-plugins` (or restart Claude Code). If your plugin is behind, Tapeback mentions it once in a session.

The MCP tools and their instructions live on the server, so those are always current, plugin or not.

## Commands

Every command works with no arguments (sensible default) or with your own words.

| Command | Does | Example |
| --- | --- | --- |
| `/tapeback:build` | Build from a call: briefs, plan, approval, build, test | `/tapeback:build the onboarding part of yesterday's sync` |
| `/tapeback:bug` | Fix a bug shown on a call | `/tapeback:bug the checkout crash Priya showed` |
| `/tapeback:moment` | See frames plus transcript for part of a call | `/tapeback:moment when they demoed the dashboard` |
| `/tapeback:clip` | Make an mp4 clip to share | `/tapeback:clip last call 12:40-14:10` |
| `/tapeback:recap` | Recap calls (TL;DR, walkthrough, decisions and to-dos) | `/tapeback:recap this week, decisions only` |
| `/tapeback:todos` | Your action items from calls | `/tapeback:todos since monday` |
| `/tapeback:join` | Send the bot to a call that isn't on your calendar | `/tapeback:join https://meet.google.com/abc-defg-hij` |
| `/tapeback:decisions` | Decision log across calls | `/tapeback:decisions auth` |
| `/tapeback:for` | Which calls discussed a file, symbol, PR, issue or topic | `/tapeback:for src/billing/invoice.ts` |
| `/tapeback:import` | Turn Jira, Linear or GitHub tickets into briefs (via your own MCP or CLI) | `/tapeback:import ENG-412 ENG-415` |
| `/tapeback:ideas` | Research a better or simpler way to do a brief, on the web and against your repo | `/tapeback:ideas the invoice export, something we can ship this week` |
| `/tapeback:ready` | Get approved briefs ready: access, installs, people, reminders | `/tapeback:ready` |
| `/tapeback:test` | Run the selected tests from a brief's test plan | `/tapeback:test` |

With no arguments, `/tapeback:build` means "build everything from my last call that belongs in this repo".

Each command runs three read-only shell commands to fill in context, pre-approved in its `allowed-tools`: `node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"` (falls back to `date +%Z`) and `git remote get-url origin`. The repo is only passed when you're inside a git repo.

The server's own prompts (`/mcp__tapeback__build` and so on) keep working. Plain words work too: "build what Priya showed on yesterday's call".

## What the skill does

The `tapeback` skill loads when you talk about a call, a brief, a recap or your to-dos. It tells Claude to:

- check `check_inbox` at the start of a session and after each brief, to send reminders you queued from the Tapeback board and act on instructions you typed into a brief,
- gather context before making a sheet, document, deck or message from a call: related calls, then the files they mention, opened with your own connectors, asking you once for anything missing,
- build small, clear changes straight away, and write a brief first for bigger or risky work, without asking you each time (say "just build it" or "brief first" to decide yourself),
- give a brief a plan, a "Before you start" checklist, dependencies on people, and "Done when" lines that each say how they're checked,
- suggest a better or simpler approach when a problem deserves it (researched on the web), one small tip when it doesn't, and nothing when there's nothing useful to say,
- wait for your approval before building a brief, run only the tests you selected, and leave it to you to mark it done,
- use your own MCPs and CLIs for GitHub, Jira, Linear, Slack, AWS, Railway, Vercel and the rest (Tapeback has no connectors of its own),
- keep secrets out of briefs, always pass your time zone, and pass the repo only inside a git repo.

## The brief window

In a terminal, briefs open as a page on localhost: read what was said and shown, tick tasks, approve, or type a change or a question. Claude Code hears it, does it, and answers in the same window. You can add pictures and files to an answer there. Half-typed text survives a refresh. In T3 Code the card shows in the chat and the same page is one click away ("Open in browser"). In other apps that show cards (Claude's desktop app), the card does this instead.

- It's a small Node script, [scripts/brief-window.mjs](scripts/brief-window.mjs), with no dependencies. The page is served to this computer only, at an address with a random key, and stops by itself after you close it.
- It reaches Tapeback with a ticket for those briefs alone, which lasts 8 hours. Disconnecting Claude Code in Tapeback ends it at once.
- Claude Code doesn't ask before each time it listens to the page: a small hook, [hooks/allow-window.mjs](hooks/allow-window.mjs), says yes to that one script and to nothing else. Your own deny rules still win.

## Notes that keep themselves up to date

When a session used one of your calls and then made a commit or opened a pull request, Claude is asked once, before it stops, to add one line with a link to that call's notes in Tapeback. If the work wasn't from the call, it adds nothing.

- It's a small Node script in [hooks/](hooks/). It runs on your computer and sends nothing itself. For two weeks it remembers call ids and short hashes, never your commands, code, file names or chat.
- Sessions that didn't use a call are left alone.
- To turn it off, set `TAPEBACK_KEEP_NOTES=0`, or switch off "Keep my notes up to date" in Tapeback's settings.

## What you do on the website reaches Claude

In a session that worked on a brief: approve it, answer its question or add what someone sent on tapeback.in, and Claude has it with the next message you send, whatever that message is about. In a brief open in the chat or on localhost, Claude hears it at once.

- It's a small Node script, [hooks/whats-new.mjs](hooks/whats-new.mjs). With each message it asks Tapeback what's new, and adds nothing when there's nothing. It gives up after 3 seconds, and your message goes through whatever happens.
- It sends a ticket and a short hash of the session's id, never your message, code or file names. The ticket came with the brief, can only read what waits for your agent, and lasts a week. Disconnecting Claude Code in Tapeback ends it at once.
- Sessions that didn't use a brief are left alone.
- To turn it off, set `TAPEBACK_WHATS_NEW=0`.

## Troubleshooting

- **You also added Tapeback by hand** (`claude mcp add ... tapeback`). Claude Code matches the two by URL, connects once and prefers the manual entry, so `/mcp` shows `tapeback` instead of `plugin:tapeback:tapeback`. Remove the manual one so the plugin's server is used:
  `claude mcp remove tapeback` (add `--scope user` or `--scope project` if that's where you added it). The commands work either way.
- **`needs authentication`**: run `/mcp`, pick the Tapeback server, choose Authenticate again.
- **A command stops with "Shell command permission check failed"**: a deny rule or managed policy blocks one of the context commands. Use plain words instead ("build from my last call"); Claude will ask for your time zone.
- **Commands don't appear**: run `/reload-plugins`, or check `/plugin` for errors.
- **Update**: `/plugin marketplace update tapeback`.

## Develop

```
claude plugin validate plugins/claude-code
claude plugin validate .
claude --plugin-dir plugins/claude-code
```

Bump `version` in `.claude-plugin/plugin.json` when you change the plugin: installed users stay on the version they have until it changes.
