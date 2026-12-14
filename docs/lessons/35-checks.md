# Lesson 35 — Automate package and application checks

[Build index](../../README.md) · `lesson-35`

A green evaluation score cannot detect a missing file in a marketplace install. Which checks could a contributor run without credentials?

## What changed

The [check script](../../scripts/check.sh) runs syntax checks, local tests and a disposable installation. A [GitHub Actions workflow](../../.github/workflows/checks.yml) pins the Claude Code CLI version and grants read-only repository access. Model comparisons and authenticated rehearsals stay separate.

## Try it

Run `sh scripts/check.sh`. Try a disposable copy with a missing reference. A package test should now fail even if the manifest still parses.

## What we verified

All 21 local tests passed. The CLI installed the copied package and listed eight Skills and one server. GitHub Actions has not run remotely.

Next we’ll check what a version change means to an existing installation.

[Source and further reading](https://code.claude.com/docs/en/plugins/manifest-reference)
