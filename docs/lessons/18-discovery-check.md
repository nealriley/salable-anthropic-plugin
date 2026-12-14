# Lesson 18 — Inspect the installed commands and server

[Build index](../../README.md) · `lesson-18`

A second server can make a broken plugin look healthy. We need to know exactly which server supplied the tools.

## What changed

The [probe](../../scripts/discover.mjs) creates a fresh profile, adds the local marketplace and inspects the Claude Code control stream. The temporary project is outside the repository. It uses no model prompt. The control protocol is version-sensitive.

## Try it

With only a privately supplied Test Mode `SALABLE_API_KEY`, run `node scripts/discover.mjs`. In a signed-in disposable profile compare the menu and `/mcp` with the result. Never grant a wildcard to reconcile different names.

## What we verified

At commit `66942a8` Claude Code 2.1.339 registered `/salable:pricing` and `/salable:access` and connected to `plugin:salable:salable` with 43 tools. A separate print-mode initialisation exposed `mcp__plugin_salable_salable__entitlements_check`. The fresh profile requested login for a model response. Registration and a completed invocation are separate findings.

Next we’ll verify an actual read against the hosted server.

[Source and further reading](https://code.claude.com/docs/en/permissions#mcp)
