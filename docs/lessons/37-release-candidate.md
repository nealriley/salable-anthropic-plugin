# Lesson 37 — Prepare the local release candidate

[Build index](../../README.md) · `lesson-37`

Someone interested in using the plugin should not have to study its full history to find the right command.

## What changed

The [README](../../README.md) offers a task menu and a separate learning path. The [changelog](../../CHANGELOG.md) identifies the candidate and the [design note](../decisions/skill-boundaries.md) explains the boundaries.

## Try it

Run `sh scripts/check.sh` and `sh scripts/upgrade-check.sh` on a clean copy. Compare the README table with the installed commands. Use the rehearsal checklist before making claims about a paid journey.

## What we verified

The local candidate installed, upgraded from a simulated 0.0.1 and registered eight commands and 43 server tools. No public release or Anthropic listing was attempted.

Next we’ll replay the history and extract the parts another plugin author can reuse.

[Source and further reading](https://code.claude.com/docs/en/plugins/overview)
