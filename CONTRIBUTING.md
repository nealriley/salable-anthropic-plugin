# Contributing

Thanks for helping improve Salable for Claude Code. This guide covers how the repository is laid out, how to make a change and how to check it.

## How it fits together

```text
.claude-plugin/marketplace.json   the local marketplace, listing one plugin
plugins/salable/                  the distributed plugin: everything a user installs
  .claude-plugin/plugin.json      name and version
  .mcp.json                       the hosted Salable MCP server
  skills/<name>/SKILL.md          the eight /salable: Skills
  references/                     guidance the Skills load on demand, and api.csv (one row per API operation)
scripts/                          setup, the terminal API helper and checks (not distributed)
tests/                            offline tests
evals/                            model evaluations of the Skills
docs/                             API notes, design decisions and architecture
```

Only `plugins/salable/` is installed. Anything a Skill needs must live inside it.

## Make a change

1. **Start from a real developer question.** Write it down, with a plausible wrong answer and what tells them apart. Try an unrelated request too, to check the Skill doesn't trigger when it shouldn't.
2. **Find the nearest Skill.** Extend it, or add a reference it links to. Create a new Skill only for a task a developer would ask for on its own.
3. **Keep the safety rules where the action happens.** Each Skill says what it may change, what needs approval and when to stop. Never widen permissions to make a test pass.
4. **Check the live API before changing a contract.** Use `sh scripts/api.sh` against Test Mode, and record what you learn in [docs/api-notes.md](docs/api-notes.md).
5. **Add a test.** Add an offline test in `tests/`, a model evaluation case in `evals/`, or both.

## Check it

```sh
sh scripts/check.sh          # offline: shell syntax, unit tests, package layout, links, a clean install
sh scripts/upgrade-check.sh  # installs an older version in a throwaway profile, then upgrades it
```

Neither needs a Salable key or a Claude account. CI runs both, and builds the dev container.

[Model evaluations](evals/README.md) run on your Claude account and can cost money. Run them deliberately, and keep the reports private.

## Open a pull request

- Keep each pull request to one change, and say what changed, how you checked it and what's still open.
- Update [CHANGELOG.md](CHANGELOG.md) under **Unreleased**. Bump the version in `plugin.json` only as part of a release (see [releases](docs/architecture/releases.md)).

## Privacy and safety

- Use synthetic examples only. Keep keys, account and resource IDs, checkout links, raw tool output, evaluation reports and local settings out of Git.
- Use Test Mode only. Never use a live key or create a billable resource as part of a change.
- Check your staged diff, and your Git author identity, before you push.
