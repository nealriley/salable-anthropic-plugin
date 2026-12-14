# Lesson 15 — Sell prepaid export credits

[Build index](../../README.md) · `lesson-15`

A customer with 37 exports left buys two packs of 500. Should they now have 1,000 or 1,037? The answer changes again at renewal.

## What changed

The [allowance model](../../plugins/salable/references/allowances.md) gives the pricing Skill a concrete decision. Two packs of 500 add 1,000 units to an existing 37. A monthly reset is a separate event. Ask which grants survive it.

## Try it

> I use Salable tokens. I have 37 credits and buy two one-off packs of 500, without expiry. Does that let me export?

Before running `sh scripts/evaluate.sh --case allowances --runs 1`, predict the answer. Compare it with the [rubric](../../evals/allowances/graders/outcome.md).

Give a balance of 1,037 assuming no other changes. Explain that spending rights or an entitlement must be checked separately. Do not apply a recurring reset to a one-off pack.

## What we verified

All three quote examples passed with `node --test tests/quotes.test.mjs`. The balance calculation assumes an additive purchase and no intervening spend.

Next we’ll separate a receipt from a lasting right.

[Source and further reading](https://salable.app/docs/token-billing)
