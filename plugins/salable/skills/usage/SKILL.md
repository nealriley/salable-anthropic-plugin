---
name: usage
description: Implement Salable metering, billable event recording, retries and usage reconciliation for charges after consumption.
---

# Count a completed billable event once

Define a successful business event, the authenticated paying owner, meterSlug and exact unit. Match the recurring plan and period. Keep included tiers in pricing. Exclude metered quantity from checkout. Distinguish the subscription grant from permission to incur usage.

Persist an event ID with the completed operation. In application code send POST /api/usage/record with owner, meterSlug and positive integer increment. Use a stable Idempotency-Key per logical event across retries. Protect against re-executing the underlying job too. Batches need durable non-overlapping boundaries.

204 means accepted for processing. Totals may lag. For a timeout, check the durable record and retry identical inputs with the same key inside the 24-hour window. On 409 investigate in-flight requests and payload changes. Avoid replay after the window without reconciliation. Compare accepted events with /api/usage-records and the finalised period. Never send a negative increment to repair a mistake.

[Record usage](https://salable.app/docs/recording-usage)

For application code use the documented Salable REST API server-side. Keep secrets private. Stop implementation without a trusted app identity. Do not perform remote mutations from this Skill.

When the request is ambiguous, spans domains or proposes changes, read `${CLAUDE_PLUGIN_ROOT}/references/interaction.md`. A selection never approves a change.

For a specific API operation, look up the matching rows in `${CLAUDE_PLUGIN_ROOT}/references/api.csv`. Blank tool cells mean no direct match was observed. Verify the current schema and permissions before use.
