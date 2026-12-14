---
name: checkout
description: Build or review a Salable checkout flow in an authenticated app, including carts, currency and return handling.
---

# Help the buyer start checkout

Locate the authenticated server entry point, owner and intended grantee. Review the existing price in the intended environment first. Ask for the approved plan ID if unavailable. Preserve the app's conventions and return URLs. Never let a request body set arbitrary price, owner, redirect or plan IDs.

For one plan create a server POST action. Protect against cross-site submissions. Send POST /api/checkout with planId, owner, explicit grantee, interval, intervalCount and selected currency. For one-off prices use null interval fields. An omitted grantee can create a group. Validate the returned data.url before redirecting. Never log a checkout link.

For a changing basket use POST /api/carts, manage its cart items and then POST /api/carts/{id}/checkout. Verify cart ownership and its final contents. Check cadence, currency, quantity, coupon or promotion code, tax, trial and one-off compatibility. Never attach a quantity to metered or fixed seat charges.

Check entitlement again on the server when a user returns. A success URL can be visited directly. Test cancellation and delayed activation. Never silently repeat a timed-out purchase.

[Quick Checkout](https://salable.app/docs/quick-checkout) · [Cart flow](https://salable.app/docs/cart-and-checkout)

For application code use the documented Salable REST API server-side. Keep secrets private. Stop implementation without a trusted app identity. Do not perform remote mutations from this Skill.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
