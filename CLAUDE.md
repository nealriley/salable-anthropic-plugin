# Working on Salable for Claude Code

This repository packages the Salable plugin for Claude Code: eight Skills, the hosted Salable MCP server and terminal tools for the REST API. Follow the user's goal. To use Salable, use the matching `/salable:` Skill. To change the plugin, read CONTRIBUTING.md first.

## Use Salable

- Trace the question to the nearest Skill. If a Skill is unavailable, read its SKILL.md and say so.
- For REST calls from a terminal, use `sh scripts/api.sh` (`ops`, `show`, `schema`, `get`). It reads only. Check behaviour against docs/api-notes.md, then the live API.
- To put a command in the Salable terminal pane, use `sh scripts/terminal.sh type '…'`. Never press Enter for the user, and never type a secret.

## Change the plugin

- Inspect git status and preserve the user's work. `plugins/salable/` is what users install: keep everything a Skill needs inside it.
- Keep decisions, permission boundaries and stop conditions visible in the Skill. Put detailed examples in a linked reference.
- Reproduce a problem first, with a failing test in `tests/` or a case in `evals/`. Run `sh scripts/check.sh` and `sh scripts/upgrade-check.sh`. Model evaluations cost money: ask before running them.
- For setup changes, review the dev container, `scripts/install-workspace.sh` and `scripts/setup.sh` together, and test a clean and a repeat start.
- Leave pushing and tagging to explicit requests. Keep the existing `lesson-NN` tags.

## Session safety

Use `sh scripts/setup.sh` to launch the dedicated profile. For missing access, point to https://salable.app/dashboard/api-keys and the hidden terminal prompt. Never request secrets in chat, print environment variables or read credential files. Keep login links, codes, keys and raw account data out of logs and commits.

Use only Test Mode. Keep normal Claude permission checks. Stop on missing app identity, an unclear workspace, duplicate servers or a declined proposal. Before a write, show the exact changes and get explicit approval. Never retry an uncertain purchase: reconcile the cart and subscription first.
