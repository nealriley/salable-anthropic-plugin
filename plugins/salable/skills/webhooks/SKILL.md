---
name: webhooks
description: Implement or troubleshoot Salable webhook signatures, duplicate event delivery, missed notifications and reconciliation.
---

# Receive a change once

Select only the needed event types. Each destination has its own secret. In a server POST route capture the exact bytes before parsing. Check the ISO x-salable-timestamp within five minutes in either direction. Verify the hex x-salable-signature as HMAC-SHA256 over timestamp, a period and the raw bytes using that destination secret. Reject invalid lengths before constant-time comparison. Never log the payload or secret.

After verification validate the event schema. Use x-salable-event-id with the configured destination as a delivery key. The signature covers timestamp and body, so keep business effects independently idempotent. Atomically persist the event or enqueue it before returning success. Return success for a known duplicate. A transient storage failure must be retriable.

Re-read current subscription and entitlement state for out-of-order events. Distinguish a successful ping from a business event. Inspect destinations, attempts and retention before considering an authorised resend. Never replay an event simply to diagnose it.

[Webhooks](https://salable.app/docs/webhooks) · [Events](https://salable.app/docs/listen-for-salable-events)

For application code use the documented Salable REST API server-side. Keep secrets private. Stop implementation without a trusted app identity. Do not perform remote mutations from this Skill.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
