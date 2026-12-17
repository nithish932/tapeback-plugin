# Tapeback plugins

[Tapeback](https://tapeback.in) records your Google Meet, Zoom, Teams and Webex calls, including what was **shown** on screen, and gives your coding agent the whole call over MCP: frames between two timestamps, clips, search, decisions, and briefs you can build from.

This repo has the agent integrations. They are thin: a pointer to the hosted Tapeback MCP server (`https://mcp.tapeback.in/mcp`), short commands, and instructions for the agent. You need a Tapeback account; the first use signs you in with OAuth.

## Claude Code

```
/plugin marketplace add nithish932/tapeback-plugin
/plugin install tapeback@tapeback
```

Adds the MCP server, `/tapeback:build`, `bug`, `moment`, `clip`, `recap`, `todos`, `decisions`, `for`, `import`, `ready` and `test`, plus a `tapeback` skill for the brief workflow. Details: [claude-code/README.md](claude-code/README.md).

## Codex

```
codex mcp add tapeback --url https://mcp.tapeback.in/mcp
codex mcp login tapeback
```

Then paste [codex/AGENTS.md](codex/AGENTS.md) into your `AGENTS.md`.

## Any other MCP client

Add `https://mcp.tapeback.in/mcp` as a remote (streamable HTTP) MCP server. Docs: https://tapeback.in/developers/docs

## License

MIT for the files in this repo. The Tapeback service itself is not open source.
