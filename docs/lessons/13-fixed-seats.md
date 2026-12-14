# Lesson 13 — Charge once for five named editors

[Build index](../../README.md) · `lesson-13`

Five editors paying £49 each owe £245. Our customer wants one £49 invoice and five places on the roster.

## What changed

The [seat guide](../../plugins/salable/references/fixed-seats.md) separates the item type from the billing scheme. Pricing and access can both consult it. The [quote example](../../tests/quotes.test.mjs) makes the business expectation executable.

## Try it

Run `node --test tests/quotes.test.mjs` and `sh scripts/evaluate.sh --case fixed-seats --runs 1`. Inspect the actual proposed charge, the number of units sent to checkout and the access rule for editor six.

## What we verified

The quote test passed. Both answers scored 1.00 in a single comparison. The plugin proposed one fixed charge. The baseline proposed five £9.80 units. Both totals work, but only the first used the intended fixed scheme. The judge accepted both, so the score hides a difference in implementation.

Next we’ll test an exact boundary where an error changes the invoice.

[Source and further reading](https://salable.app/docs/products-and-pricing)
