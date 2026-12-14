# Lesson 22 — Keep a narrow edit narrow

[Build index](../../README.md) · `lesson-22`

What happens to the annual price when a developer changes only the monthly fee?

## What changed

The [update guide](../../plugins/salable/references/updates.md) separates the original read, cumulative draft and persisted state. A missing entitlement array or an omitted trial value can alter unrelated behaviour.

## Try it

Try the [incomplete read case](../../evals/partial-update/prompt.md). In a second turn add “also change the trial to 21 days”. Require a two-row diff against the original. Never send a replacement while a child page is missing.

## What we verified

Installation and guide packaging passed. The exercise intentionally includes no remote update. It provides no evidence of price migration.

Next we’ll practise recovering when a call times out.

[Source and further reading](https://salable.app/docs/upgrade-downgrade-subscription)
