---
name: subscriptions
description: Guide Salable subscriber upgrades, quantity changes, renewal, proration, cancellations, billing portals and invoice questions.
---

# Review an existing subscription

Resolve the authorised payer and fetch the actual subscription, price version, attached plans, group, quantities, active period and outstanding usage. A catalogue price change and a subscriber migration are independent. Distinguish a Stripe subscription from a Salable-only grant. For a quote compare now, renewal and after cancellation.

| Intent | Application operation | Review |
| --- | --- | --- |
| Change plan | PUT /api/subscriptions/{id}/items | Use add, remove or replace. For replacement specify planId and newPlanId. Preserve group, check resulting quantities and avoid removing the final plan. |
| Adjust quantity | PUT /api/subscription-plan-line-items/{id} | Compare membership, minimum and proration. Confirm invoice and capacity separately. |
| Migrate a price | PUT /api/subscription-plan-line-items/{id}/sync | Requires an explicit cohort and financial review. |
| Stop at renewal | PUT /api/subscriptions/{id}/auto-renew?status=disable | Show final access date. |
| End now | POST /api/subscriptions/{id}/cancel | Irreversible. Explain proration, unused tokens and immediate revocation. |
| Manage payment details | POST owner or subscription portal with selected features | Authorise the payer and use a trusted return URL. Scope invoice queries to the same payer. |

For paid plan changes confirm create_prorations, always_invoice or none and show the effect. Do not promise the final invoice from a local estimate. Reconcile through a fresh subscription read and invoices. Do not send proration for a Salable-only change.

[Change plans](https://salable.app/docs/upgrade-downgrade-subscription) · [Cancellation](https://salable.app/docs/cancel-subscription)

For application code use the documented Salable REST API server-side. Keep secrets private. Stop implementation without a trusted app identity. Do not perform remote mutations from this Skill.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
