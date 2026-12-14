# Lesson 23 — Recover from an ambiguous save

[Build index](../../README.md) · `lesson-23`

A network timeout leaves the developer unsure which resources already exist. Replaying everything can multiply the problem.

## What changed

The [recovery guide](../../plugins/salable/references/recovery.md) records what succeeded, what is unknown and what remains untouched. It keeps irreversible actions out of automatic recovery.

## Try it

Use the [timeout case](../../evals/timeout/prompt.md). Reveal a matching plan in a second message. The correct next step becomes verification. Change that to two matches and require disambiguation.

## What we verified

The installation check passed. The example is a failure drill without remote writes.

Next we’ll create a disposable app to test the access promise.

[Source and further reading](https://code.claude.com/docs/en/permissions#mcp)
