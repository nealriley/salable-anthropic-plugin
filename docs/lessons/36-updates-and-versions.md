# Lesson 36 — Rehearse an upgrade

[Build index](../../README.md) · `lesson-36`

A tutorial reader wants to revisit a lesson. A plugin user wants a predictable update. Those are different reasons to put a label on a revision.

## What changed

The [version policy](../architecture/releases.md) keeps one package version in the plugin manifest. The [upgrade check](../../scripts/upgrade-check.sh) simulates an earlier release in a disposable profile.

## Try it

Run `sh scripts/upgrade-check.sh`. Compare the two inventory lines with `git tag --list "lesson-*"`. Which command answers the question “what did I install?”

## What we verified

The CLI initially reported 0.0.1, applied an update and reported 0.1.0 in a fresh command. This exercised the local marketplace only.

Next we’ll assemble the release candidate and document its remaining gates.

[Source and further reading](https://code.claude.com/docs/en/plugin-marketplaces)
