---
name: tokens
description: Guide Salable prepaid balance reads, token consumption, retry keys and insufficient-credit handling in app code.
---

# Spend against the correct owner

Verify the right to perform the job independently of the balance. Derive owner and beneficiary from the authenticated app, resolve the exact token slug and check the overage policy. Inspect GET /api/tokens/balance?owner=…&token=… for display. A balance read cannot reserve funds.

For hard caps, consume before releasing work. Application code sends POST /api/tokens/consume with owner, token and positive integer amount. Use a durable Idempotency-Key per spend. A 204 accepts the spend. A 422 means insufficient balance. A 409 requires checking the in-flight job or mismatched payload. Keep an uncertain outcome pending. Never retry with a new key to force success.

Prevent duplicate fulfilment when a 204 is replayed. Reconcile the job ledger with balance records and events before retrying beyond 24 hours. Agree a recovery policy for a failed job after consumption. Never invent a refund endpoint. Cancellation can leave unused tokens. Check feature revocation and refund policy separately.

[Token billing](https://salable.app/docs/token-billing)

For application code use the documented Salable REST API server-side. Keep secrets private. Stop implementation without a trusted app identity. Do not perform remote mutations from this Skill.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
