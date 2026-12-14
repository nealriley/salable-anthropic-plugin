# Lesson 16 — Separate lifetime rights from receipts

[Build index](../../README.md) · `lesson-16`

The buyer has a receipt. Will they still be able to download next year?

## What changed

The [separate lifetime rights from receipts guide](../../plugins/salable/references/lasting-access.md) adds this decision to the pricing Skill. For one-off, perpetual or bespoke agreements, determine what outlives the payment.

## Try it

> In Salable should selling a lifetime personal export licence and giving a partner access until December use the same checkout?

Before running `sh scripts/evaluate.sh --case lasting-access --runs 1`, predict the answer. Compare it with the [rubric](../../evals/lasting-access/graders/outcome.md).

Explain perpetual access with one-off pricing for the buyer and a dated direct grant for the partner. A receipt alone cannot prove ongoing access.

## What we verified

The install check passed with the new guide included. The rubric is a prediction to test. A package check alone cannot establish model behaviour.

Next we’ll introduce a connection to the hosted catalogue. No purchase is required to design these offers.

[Source and further reading](https://salable.app/docs/perpetual-subscriptions-quick-start)
