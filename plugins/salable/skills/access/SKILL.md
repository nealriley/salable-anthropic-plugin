---
name: access
description: Resolve Salable grantees, group membership, seats and feature entitlement checks, including paid users who cannot use a feature.
---

# Trace a feature grant

Review the existing identity model before suggesting changes. Work read-only on the catalogue. Do not require account access for design advice.

- Trace the authenticated server identity, tenant and protected operation. Distinguish who pays (owner) from who benefits (grantee). Use stable external IDs. Never accept the browser's assertion of who paid.
- For a personal offer, pass the grantee deliberately. For shared use, distinguish app-enforced workspace membership from named seats assigned through a Salable group. Ask who can reassign a seat.
- Describe a direct request for the same feature from an authorised user, an outsider and a signed-out visitor. Check the intended entitlement and its value on the server. Include the owner scope when a person belongs to multiple teams.
- If somebody paid but lacks access, inspect subscription state, linked entitlements, grantee, group, expiry and cache before suggesting any change. A receipt alone cannot establish a right.

When app authentication is missing, explain what must be established and stop before provisioning or implementing checkout.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a fixed team fee and named seats, read `${CLAUDE_PLUGIN_ROOT}/references/fixed-seats.md`.

Use GET /api/entitlements/check with granteeId and the intended owner. Match data.entitlements by type entitlement and value, never a matching token or meter. Fresh active grants can include a grace period or a null perpetual expiry. Check policy before expiring one locally. Distinguish 404 from service failure and fail closed on unknowns. Verify signatures when relying on preserved results, scope caches by mode, owner and beneficiary, and invalidate on revocation.

[Check entitlements](https://salable.app/docs/check-entitlements)

For seat assignment, group edits or replacement at capacity, inspect the complete roster first. Read `${CLAUDE_PLUGIN_ROOT}/references/roster.md`.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.

When a customer paid but access fails, avoid changes and locate the first disagreement. Read `${CLAUDE_PLUGIN_ROOT}/references/diagnose.md`.
