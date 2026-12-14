# Lesson 32 — Trace a missing export

[Build index](../../README.md) · `lesson-32`

The buyer paid for a credit pack and has a balance. Why can the export still be denied?

## What changed

The [diagnostic guide](../../plugins/salable/references/diagnose.md) works backwards from the protected action. The [API map](../../plugins/salable/references/api.csv) pairs 119 method and path combinations with their jobs and 43 observed MCP counterparts. Blank cells mean no direct tool match. The list is a reference snapshot, never an authorisation to call an endpoint.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Use the [diagnostic case](../../evals/diagnosis/prompt.md). Find a token balance read and an entitlement check in the map. Which can the installed plugin inspect directly? Why is a fresh server check still necessary?

## What we verified

The HTTP example denied a token with the feature name and accepted a genuine grant. The installed package included the lookup table. Neither result establishes what a particular customer purchased.

Next we’ll turn a larger set of business questions into repeatable evaluation cases.

[Source and further reading](https://salable.app/docs/understanding-entitlements)
