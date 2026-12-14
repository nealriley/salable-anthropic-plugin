# Lesson 12 — Keep an add-on compatible

[Build index](../../README.md) · `lesson-12`

Starter and Pro may be alternatives while Analytics works with either. A single tag on everything would break the intended upsell.

## What changed

The [compatibility table](../../plugins/salable/references/trials.md) gives the pricing Skill a concrete decision. List every pair the owner should be allowed to buy together. Only the forbidden pair should share a tier tag. A trial changes collection timing, not the relationships in that table.

## Try it

> In Salable an owner can have Starter or Pro but never both. Analytics should work with either. Pro includes a 14-day trial. Which plans share a tier tag and what do I need to decide about cards?

Before running `sh scripts/evaluate.sh --case trials --runs 1`, predict the answer. Compare it with the [rubric](../../evals/trials/graders/outcome.md).

Give Starter and Pro the same tag and leave Analytics outside it. Mention the trial end or payment collection decision without promising an unconditional cardless checkout.

## What we verified

The install check passed with the new guide included. The rubric is a prediction to test. A package check alone cannot establish model behaviour.

Next we’ll separate the number of seats from the amount charged.

[Source and further reading](https://salable.app/docs/cart-and-checkout)
