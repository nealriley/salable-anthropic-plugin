# Lesson 28 — Manage an existing subscriber

[Build index](../../README.md) · `lesson-28`

Alex bought a plan last year. Changing today’s public price leaves an important question about Alex’s next invoice.

## What changed

The [subscription Skill](../../plugins/salable/skills/subscriptions/SKILL.md) connects each request to a billing decision. The [example](../../examples/reports/subscriptions.mjs) prepares paid subscription requests without sending them.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Compare `end-at-renewal` with `cancel-now`. Try replacing Starter without a proration decision. Check the payer before you generate a portal session.

## What we verified

Tests covered plan replacement in both directions, payer isolation, explicit proration, payment method access and the two different end dates. No bill was generated.

Next we’ll count billable exports.

[Source and further reading](https://salable.app/docs/subscriptions-and-billing)
