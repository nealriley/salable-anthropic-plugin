# Lesson 24 — Give Alex and Sam a real endpoint

[Build index](../../README.md) · `lesson-24`

A permission promise needs a real server action. We begin with the free app so we can see what the integration changes.

## What changed

The [loopback app](../../examples/reports/README.md) identifies two disposable users. Both can view and download. Login already exists, so the later integration can use a known identity.

## Try it

At this tag run `node --test tests/reports.test.mjs`. Compare a signed-out request, an incorrect password and the same URL under two logins. Which assertion should change once the export becomes paid?

## What we verified

The HTTP test returned 401 for missing and invalid credentials. Both valid accounts received 200 for the report and CSV. This intentionally free baseline contains no Salable requests.

Next we’ll introduce a server-owned checkout request.

[Source and further reading](https://salable.app/docs/quick-start)
