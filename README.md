# Tapeback plugins

[Tapeback](https://tapeback.in) is call context for AI agents. It hands your coding agent everything said and **shown** on your Google Meet, Zoom, Teams and Webex calls over MCP: frames between two timestamps, clips, search, decisions, and briefs you can build from. No re-explaining the call.

This repo has the agent integrations. They are thin: a pointer to the hosted Tapeback MCP server (`https://mcp.tapeback.in/mcp`), short commands, and instructions for the agent. You need a Tapeback account; the first use signs you in with OAuth.

## Claude Code

```
/plugin marketplace add tapeback/plugins
/plugin install tapeback@tapeback
```

Then sign in: `/mcp` → `plugin:tapeback:tapeback` → Authenticate. Or all from your shell, sign-in included:

```
claude plugin marketplace add tapeback/plugins && claude plugin install tapeback@tapeback && claude mcp login plugin:tapeback:tapeback
```

Adds the MCP server, `/tapeback:build`, `bug`, `moment`, `clip`, `recap`, `todos`, `decisions`, `for`, `import`, `ideas`, `ready`, `test` and `join`, plus a `tapeback` skill for the brief workflow a hook that adds a line to a call's notes when you commit work from it, and one that brings what you did on a brief on the website into your next message. Details: [claude-code/README.md](claude-code/README.md).

**Keep it updated:** `/plugin` → Marketplaces → tapeback → Enable auto-update (off by default for third-party marketplaces). Or run `claude plugin update tapeback@tapeback`. Releases: [github.com/tapeback/plugins/releases](https://github.com/tapeback/plugins/releases).

## Codex

```
codex plugin marketplace add tapeback/plugins
codex plugin add tapeback@tapeback
codex mcp login tapeback
```

Adds the MCP server, the brief window (your briefs on localhost, to read, approve and ask about while Codex listens), a hook that brings what you did on a brief on the website into your next message, and one that adds a line to a call's notes when you commit work from it (what it keeps, and how to turn it off: [claude-code/README.md](claude-code/README.md#notes-that-keep-themselves-up-to-date)). Codex doesn't run a plugin's hooks until you've reviewed and trusted them. To update: `codex plugin marketplace upgrade tapeback`.

Only want the server? `codex mcp add tapeback --url https://mcp.tapeback.in/mcp`, then `codex mcp login tapeback`. If you added it that way before, run `codex mcp remove tapeback` first.

Then paste [codex/AGENTS.md](codex/AGENTS.md) into your `AGENTS.md`. It is a copy, so it won't update itself; the Tapeback tools and server instructions it relies on always do.

## Any other MCP client

Add `https://mcp.tapeback.in/mcp` as a remote (streamable HTTP) MCP server. Docs: https://tapeback.in/developers/docs

## License

MIT for the files in this repo. The Tapeback service itself is not open source.
