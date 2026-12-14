# Lesson 14 — Bill only the excess

[Build index](../../README.md) · `lesson-14`

We promised the first thousand exports are included. A rate attached to the wrong tier can bill for all 1,001.

## What changed

The [overage calculation](../../plugins/salable/references/overage.md) gives the pricing Skill a concrete decision. At export 1,001 a graduated rate charges 2p for one extra unit. A volume rate of 2p applied to all 1,001 units would charge £20.02.

## Try it

> For a Salable subscription include 1000 successful exports per month then charge 2p each. What are the variable charges at 999, 1000, 1001 and 1250?

Before running `sh scripts/evaluate.sh --case overage --runs 1`, predict the answer. Compare it with the [rubric](../../evals/overage/graders/outcome.md).

Give £0, £0, £0.02 and £5 using graduated usage above the threshold. Do not reprice the first thousand.

## What we verified

The two local examples passed with `node --test tests/quotes.test.mjs`. These arithmetic assertions describe the offer. Reconcile a real usage period separately.

Next we’ll examine the case where the buyer pays before consumption.

[Source and further reading](https://salable.app/docs/metered-usage)
