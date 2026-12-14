# Connecting the local plugin

For design-only lessons without a server, use the `lesson-16` checkpoint. The current package registers one remote HTTP server. When enabled, Claude Code can send the configured bearer credential to Salable. Inspect [the transport](../../plugins/salable/.mcp.json) before loading it.

1. Use an isolated Claude Code profile and a disposable app outside this repository. Sign in to Claude Code separately. Review the plugin list, project, user and managed MCP configuration. Stop if another Salable connection or conflicting permission rule is present.
2. In the intended Salable Test Mode organisation, have the operator identify the workspace and a non-sensitive catalogue record if one exists. Supply only the Test Mode secret as `SALABLE_API_KEY` via a private launch environment. Keep it out of the repo, chat, shell history, debug output and client bundle.
3. Install the local marketplace and plugin following the [README](../../README.md). Start a fresh session. Check `/mcp`, the Skill menu and the actual tools, including server prefixes. If disconnected, check that the launch process inherited the variable, restart, then recheck. Never duplicate the server just to obtain shorter tool names.
4. Ask for a read-only comparison with the known record. A working connection and an empty list are insufficient to prove the target. For a new empty organisation, independently confirm the operator's Test Mode selection and credential provenance and reconcile a harmless authenticated read. Stop on ambiguity.
5. Keep normal permissions. Do not grant blanket access to Salable tools. Never print headers or record customer rows. Record the version, commit, command, effective tool names, mode evidence and a sanitised result.

[Claude Code MCP](https://code.claude.com/docs/en/mcp) · [Salable Test Mode](https://salable.app/docs/testing-and-development)
