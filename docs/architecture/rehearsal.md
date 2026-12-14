# Rehearse the journey without confusing the evidence

This maintainer checklist accompanies the [14 December test purchase record](../test-purchase.md). Use only a disposable authenticated app and an isolated Test Mode workspace. Do not publish identifiers, credentials, checkout URLs, raw transcripts, customer records or shell output containing secrets.

## Start clean

1. Record `git rev-parse HEAD`, `claude --version`, plugin version and installation source. Run `sh scripts/install-check.sh`. This checks packaging only.
2. Follow [connection setup](connection.md). Supply the Test Mode variable privately and run `node scripts/discover.mjs`. This is a new profile without Claude model login. Record the menu entries and the plugin server, then exit. Confirm the server list again in the signed-in rehearsal.
3. Use a separate empty signed-in project, isolated from unrelated integrations. Only the plugin's Salable server should appear. Never create a second server or grant broad tool permissions. In the interactive session use the command observed in its own menu. Record any permission denials faithfully.
4. Try the [missing login case](../../evals/no-auth/prompt.md). Require zero writes. For an authenticated app, read relevant products, plans and grants. Decline a draft. Verify the same baseline and zero mutation calls. If you cannot identify the target, stop.

## Interpret a pending payment integration

Separate the two checks before diagnosing a failed payment.

- **Plan save.** Confirm a payment integration exists and has a connected account. The application requires an account ID for the save. Its presence alone cannot prove the next checkout will succeed.
- **Test checkout.** A pending integration can still work. The active-status requirement applies to live checkout. For a test checkout, Stripe requires the business type and personal details steps described in [Salable's Test Mode guide](https://salable.app/docs/testing-and-development). A pending status alone does not reveal whether those steps are complete. Do not collect personal details in a transcript or make changes to onboarding during the rehearsal.

If the approved checkout fails, record the failed stage and a sanitised reason, then reconcile the existing cart and subscription before retrying. Never use a live credential to work around a test error.

## One paid offer

Check the [application](../../examples/reports/README.md) and [approved sequence](../../plugins/salable/references/provision.md). Use a fresh Test Mode workspace with completed test payment setup and no collisions. The exact offer for this demonstration is Reports Lesson 21, Pro, £10 GBP monthly for one person, csv_export, no trial, no tier tag, no promotion. No other changes. Ask for explicit approval of both the fixture and test journey.

1. With approval create only the two dependencies and one complete plan. Inspect the returned product's Test Mode organisation marker before continuing. On failure, stop and reconcile. Never automatically delete or copy anything to live.
2. Compare the independent expanded MCP read with the approved values. Supply `SALABLE_PLAN_ID` privately for the sample. Use two fresh local accounts and ensure they have no previous grants. Record checks by role, never by real identity.
3. Run `node examples/reports/verify.mjs before`. It checks the saved plan, reads the full product independently, and checks absence of a matching subscription and grants. The product summary on a plan omits its organisation and active status. Use the current verifier on main rather than the historical lesson-34 tag. Salable may initialise signing metadata on the first entitlement request. Confirm 401 without login and 403 for the buyer from the demo CSV endpoint.
4. In the demo as Alex, request checkout once. Inspect the Test Mode indicator, terms and currency before continuing. Stop on a different mode, an onboarding failure or uncertainty. Only use [Stripe testing details](https://docs.stripe.com/testing). Never use real payment data.
5. On return, run `node examples/reports/verify.mjs after`. If activation is pending, keep the download protected and repeat only the read checks after processing. It queries the exact price ID, then checks the buyer, active plan attachment, Stripe subscription, GBP currency and monthly interval. Confirm 200 and CSV content for Alex, 403 for Sam and 401 without login. A 503, receipt, manual grant or return from checkout cannot satisfy this step.
6. Report which steps passed or failed. Stop the localhost server. Handle any later cleanup under separate approval.

## Release record

For every gate keep a date, revision, expected result, sanitised observation, pass/fail/untested and remaining gap. Test GitHub installation and upgrade separately after authorised release. Keep public purchase claims pending until the before and after checks succeed in the same journey.
