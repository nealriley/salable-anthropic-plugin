---
name: pricing
description: Design or review Salable pricing when a developer wants to monetise a feature, choose a billing model or change a plan. Skip cosmetic pricing page edits.
---

# Review a Salable offer

Start from the developer's request. For advice, work offline with what they tell you. Keep this review read-only.

1. Identify the paying owner, the beneficiary (grantee) and the protected action. If “£10 for Pro” could cover one person or their workspace, ask who the purchase covers before choosing a model. Keep any explicit choices.
2. Describe one invoice in the chosen currency and cadence. Ask for missing commercial terms before presenting a final price. Label illustrative figures and unresolved assumptions.
3. Map the offer to a product, plan, billable line item and entitlement. Name the server action that must check access with the authenticated identity.
4. Give one allowed and one denied example, including a direct request that bypasses the UI. End with the most consequential open question if anything is unresolved.

For a quick question, give only the relevant part of this review.

When translating an offer into Salable catalogue objects, keep charges and grants separate. Read `${CLAUDE_PLUGIN_ROOT}/references/offer-structure.md`.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For an open-ended monetisation question, compare offers at two workloads before committing to a pricing model. Read `${CLAUDE_PLUGIN_ROOT}/references/discovery.md`.

For individual fixed subscriptions, map the feature to a separate grant and compare two logins. Read `${CLAUDE_PLUGIN_ROOT}/references/personal-plan.md`.

When comparing intervals or currencies, check each first invoice and renewal independently. Read `${CLAUDE_PLUGIN_ROOT}/references/cadence.md`.

For tiers, trials and add-ons, confirm exclusivity and initial payment behaviour. Read `${CLAUDE_PLUGIN_ROOT}/references/trials.md`.

For team offers with named members, compare the pack price with a per-person charge. Read `${CLAUDE_PLUGIN_ROOT}/references/fixed-seats.md`.

For included usage and overage, calculate both sides of each tier boundary. Read `${CLAUDE_PLUGIN_ROOT}/references/overage.md`.

For pricing prepaid credits, distinguish pack quantity from balance units. Read `${CLAUDE_PLUGIN_ROOT}/references/allowances.md`.

For one-off, perpetual or bespoke agreements, determine what outlives the payment. Read `${CLAUDE_PLUGIN_ROOT}/references/lasting-access.md`.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
