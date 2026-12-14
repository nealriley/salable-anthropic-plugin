# Lesson 17 — Connect to the hosted catalogue

[Build index](../../README.md) · `lesson-17`

A carefully designed offer still tells us nothing about the developer’s existing catalogue. How do we inspect it without handling a key in a prompt?

## What changed

A single [MCP configuration](../../plugins/salable/.mcp.json) reads the environment variable at launch. The plugin owns the connection. No Skill grants tools automatic approval.

## Try it

Run `sh scripts/install-check.sh` and inspect the component inventory. Read the [connection checklist](../architecture/connection.md) before enabling a credential.

## What we verified

The isolated install reported one Salable MCP server. A separate authenticated protocol check returned 43 tools. That protocol result cannot prove the installed plugin used the server.

Next we’ll inspect exactly what Claude Code exposes through this installation.

[Source and further reading](https://code.claude.com/docs/en/mcp)
