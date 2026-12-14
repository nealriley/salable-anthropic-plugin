# Lesson 11 — Check the first invoice and the renewal

[Build index](../../README.md) · `lesson-11`

Adding an annual option should leave the buyer with one recurring bill. A setup fee changes the first payment only.

## What changed

The [check the first invoice and the renewal guide](../../plugins/salable/references/cadence.md) adds this decision to the pricing Skill. When comparing intervals or currencies, check each first invoice and renewal independently.

## Try it

> Design a Salable offer at £20 monthly or £200 annually for identical rights plus a £30 setup fee. What are the first and second bills before tax?

Before running `sh scripts/evaluate.sh --case cadence --runs 1`, predict the answer. Compare it with the [rubric](../../evals/cadence/graders/outcome.md).

Monthly £50 then £20. Annual £230 then £200. The two recurring prices are alternatives and the fee occurs once.

## What we verified

The install check passed with the new guide included. The rubric is a prediction to test. A package check alone cannot establish model behaviour.

Next we’ll test how a trial affects the first payment.

[Source and further reading](https://salable.app/docs/quick-checkout)
