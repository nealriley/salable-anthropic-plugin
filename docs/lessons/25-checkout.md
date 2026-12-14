# Lesson 25 — Start checkout as the signed-in buyer

[Build index](../../README.md) · `lesson-25`

A browser can submit a different user ID or a cheaper plan. Which fields should the server trust?

## What changed

The [checkout Skill](../../plugins/salable/skills/checkout/SKILL.md) and [demo client](../../examples/reports/salable.mjs) derive the buyer and beneficiary from the login. The server fixes the plan, currency and interval and accepts only a Stripe test redirect.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Read the test POST containing a different owner and plan. Compare it with the outgoing request. The local responses are simulated. Wait until Lesson 26 before practising a purchase.

## What we verified

The app rejected unauthenticated and cross-origin requests. One authorised POST produced a 303 and the intended body. A foreign or live checkout redirect failed. No money moved.

Next we’ll check the protected action without trusting the return URL.

[Source and further reading](https://salable.app/docs/quick-checkout)
