# Lesson 30 — Spend the last credit

[Build index](../../README.md) · `lesson-30`

Two tabs show the same last credit. A balance check cannot decide which job should run.

## What changed

The [token Skill](../../plugins/salable/skills/tokens/SKILL.md) separates permission from payment. The [debit example](../../examples/reports/tokens.mjs) uses consumption as the decision and distinguishes a replay.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Compare a 422, a 409 and a replayed 204. Which should release a second export? None. A replay needs reconciliation with durable job state.

## What we verified

A fake atomic service accepted one job and rejected the second. The first replay returned a fulfilment check. These tests verify handling of responses, not service concurrency.

Next we’ll verify the events that let the app reconcile delayed work.

[Source and further reading](https://salable.app/docs/token-billing)
