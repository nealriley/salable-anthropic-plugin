# Lesson 09 — Find the unit of value

[Build index](../../README.md) · `lesson-09`

“Start charging for exports” leaves open whether the customer buys the right to export or a quantity of exports.

## What changed

The [find the unit of value guide](../../plugins/salable/references/discovery.md) adds this decision to the pricing Skill. For an open-ended monetisation question, compare offers at two workloads before committing to a pricing model.

## Try it

> I have a reporting app and want to start charging for downloads with Salable. No account yet. Should I charge for access or for each export?

Before running `sh scripts/evaluate.sh --case discovery --runs 1`, predict the answer. Compare it with the [rubric](../../evals/discovery/graders/outcome.md).

Compare fixed access and payment per event against a shared example. Keep illustrative numbers distinct from chosen terms. No authentication is required for advice.

## What we verified

The install check passed with the new guide included. The rubric is a prediction to test. A package check alone cannot establish model behaviour.

Next we’ll turn a confirmed promise into a small catalogue.

[Source and further reading](https://salable.app/docs/core-concepts)
