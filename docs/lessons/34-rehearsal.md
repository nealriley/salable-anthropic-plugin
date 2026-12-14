# Lesson 34 — Rehearse the purchase in isolation

[Build index](../../README.md) · `lesson-34`

A successful mock can hide the very failure we care about. Did the payment create a subscription that unlocked the download for the right person?

## What changed

The [rehearsal](../architecture/rehearsal.md) separates discovery, model execution, approval and purchase. The [verifier](../../examples/reports/verify.mjs) checks the offer and the buyer before and after payment. Because a reference read can be denied, the catalogue entry point now states its write conditions directly.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Run the offline tests first. In the verifier test change the active subscription to a direct grant or switch the unit amount from 1000 pence to 10. Follow the hosted rehearsal only with the approved fixture.

## What we verified

Claude Code 2.1.339 registered eight commands and connected to 43 tools in the fresh profile. A separate signed-in project with only the plugin server stopped on missing login even with reference access. Synthetic checks rejected a direct grant, an incomplete read, wrong units and another environment. At this checkpoint the payment exercise was still outstanding.

## Correction after replay

The original Lesson 34 mock put the product's organisation and active flag inside the plan response. The expanded product actually supplies only its ID, name and archive date. Use the current verifier on the main branch for the connected exercise. It fetches the full product separately, checks the organisation and filters the purchased subscription by the reviewed price. The revised local test also checks the HTTP download before and after a simulated payment. The original tag is preserved so you can compare the assumptions.

## What happened at checkout

In the [hosted rehearsal](../test-purchase.md), the demo rejected a valid Stripe sandbox redirect. We checked the original cart and fixed the redirect validation before submitting one payment. Stripe showed success while Alex still received 403. Once the subscription was active Alex received the CSV and Sam still received 403. If this happens, check the subscription and entitlement again before considering another purchase.

Next we’ll automate what can run without any account.

[Source and further reading](https://salable.app/docs/testing-and-development)
