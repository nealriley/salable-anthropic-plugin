# Lesson 31 — Recognise a redelivery

[Build index](../../README.md) · `lesson-31`

A retry of the same event can have a fresh timestamp and a different signature. Which part of the delivery should identify the event?

## What changed

The [receiver](../../examples/reports/webhook.mjs) verifies the exact raw bytes and passes the event ID to a storage function. The [webhooks Skill](../../plugins/salable/skills/webhooks/SKILL.md) explains how a durable inbox and idempotent business effects complement each other.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Reserialise the same JSON without its spaces and compare the signature. Deliver the original twice with different timestamps. Replace the in-memory test inbox with a failed write.

## What we verified

The receiver rejected altered bytes, short signatures and stale or future requests. A storage failure returned 503. Two valid deliveries produced one in-memory record. This is a local fixture.

Next we’ll trace a paid user who still cannot export.

[Source and further reading](https://salable.app/docs/webhooks)
