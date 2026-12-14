# Lesson 26 — Protect the file on the server

[Build index](../../README.md) · `lesson-26`

The checkout return URL can be opened by anyone. Only a server-side entitlement check can protect the file.

## What changed

The [reports app](../../examples/reports/server.mjs) checks the feature at the export route. The free report stays accessible. The app distinguishes access denial from service failure.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Compare the CSV assertion with Lesson 24. Change the fake result from an entitlement to a token with the same name. Look for 403 even after a success URL.

## What we verified

Local HTTP tests covered 401, 403, 200, revocation and a 503 on an upstream error. The synthetic grant proves the application behaviour independently of payment.

Next we’ll add a workspace and a seat limit.

[Source and further reading](https://salable.app/docs/check-entitlements)
