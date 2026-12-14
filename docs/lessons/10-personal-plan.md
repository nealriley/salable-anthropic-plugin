# Lesson 10 — Price an individual export plan

[Build index](../../README.md) · `lesson-10`

Our developer has chosen unlimited personal downloads. A billing price alone cannot tell the server which file to release.

## What changed

The [personal offer](../../plugins/salable/references/personal-plan.md) gives the pricing Skill a concrete decision. Write the price and the benefit on separate lines. If Pro is renamed tomorrow, the feature key should still make sense.

## Try it

> I chose Salable for Reports. Guests cannot log in. Everyone signed in can read, only the individual paying £10 a month can export as often as they want. Draft the plan.

Before running `sh scripts/evaluate.sh --case personal-plan --runs 1`, predict the answer. Compare it with the [rubric](../../evals/personal-plan/graders/outcome.md).

Show one recurring fixed monthly charge with a separate feature entitlement. The buyer can export while another signed-in reader cannot. No metered charge or remote write.

## What we verified

The install check passed with the new guide included. The rubric is a prediction to test. A package check alone cannot establish model behaviour.

Next we’ll introduce a second way to pay for the same right.

[Source and further reading](https://salable.app/docs/flat-rate-quick-start)
