# Lesson 08 — Install the plugin from a local marketplace

[Build index](../../README.md) · `lesson-08`

A plugin can load from its source tree while a referenced guide is missing from its installed package.

## What changed

The [marketplace](../../.claude-plugin/marketplace.json) points at the plugin folder. The plugin manifest owns its version. The [installation check](../../scripts/install-check.sh) makes a copy in a temporary profile and compares each installed file with its source.

## Try it

Run `sh scripts/install-check.sh` with Node.js 22.16+ and Claude Code. Follow each command in the script. Notice that `salable@salable-lessons` identifies a package in a marketplace. It is not a Skill command.

## What we verified

Strict checks passed, both Skills appeared in the inventory, and the package file comparisons passed. The local marketplace reads from its folder, so updating it does not demonstrate a remote upgrade.

Next we’ll put these components to work on the developer’s business model.

[Source and further reading](https://code.claude.com/docs/en/plugins/create-marketplace)
