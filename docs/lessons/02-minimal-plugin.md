# Lesson 02 — Load an empty plugin

[Build index](../../README.md) · `lesson-02`

Lesson 01 gave us a question. Before we teach Claude how to answer it, how will we know the package loaded?

## What changed

We added [a plugin manifest](../../plugins/salable/.claude-plugin/plugin.json) with an identity, author and version. The plugin lives under `plugins/salable` so its future marketplace can sit above it. Claude Code can infer a name without a manifest. Declaring it keeps the name stable when the folder moves.

## Try it

From the repository root with Claude Code 2.1.339 or a compatible version, run

```sh
claude plugin validate --strict ./plugins/salable
claude --plugin-dir "$PWD/plugins/salable" plugin details salable
```

For an interactive session, use `claude --plugin-dir "$PWD/plugins/salable"`. Loading a directory this way lasts for that session.

## What we verified

The strict manifest check passed. The inventory showed `salable@inline` version 0.1.0 and zero Skills. The separate directory submission checks flagged a missing licence and icon. Local development does not require a directory listing.

Next we’ll add a single discoverable Skill and compare the inventory.

[Source and further reading](https://code.claude.com/docs/en/plugins/manifest-reference)
