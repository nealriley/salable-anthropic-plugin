# Who gets the CSV after payment?

On 14 December 2026 we bought one personal Pro subscription in Stripe’s sandbox. Alex could download the CSV once Salable reported the entitlement. Sam could still read the free report but could not download the file. The first redirect failed and we recovered the original cart.

| Request to `/export.csv` | Before checkout | While Stripe showed success | After subscription verification |
| --- | --- | --- | --- |
| Signed out | 401 | 401 | 401 |
| Alex, the buyer | 403 | 403 | 200 with the expected January row |
| Sam, a second login | 403 | 403 | 403 |

The [app](../examples/reports/server.mjs) checked the signed-in user on each request. The interval between Stripe showing success and Salable granting access is why the return page should let the buyer check again without submitting a second purchase.

## What ran

Claude Code 2.1.339, Node.js 24.21.0 and local candidate 0.2.0-rc.1. The initial run used `3a14701`. The corrected redirect handler used for recovery is in `e9599d1`. The plugin files stayed the same. The app runs directly under Node with no compilation step.

| Recommendation and source | What we did | Evidence | Limit |
| --- | --- | --- | --- |
| [Test the plugin locally](https://code.claude.com/docs/en/plugins/overview) | Install from the local marketplace in a disposable profile and check discovery. | Passed. Eight Skills, one Salable server, 43 tools. | This clean profile had no model login. The signed-in exercise used a separate temporary project with the local plugin loaded via `--plugin-dir`. |
| [Check the effective MCP names and permissions](https://code.claude.com/docs/en/permissions#mcp) | Invoke `/salable:catalogue` with only the plugin’s Salable connection. Review each requested tool and the exact write arguments. | Passed. Server `plugin:salable:salable`, tool prefix `mcp__plugin_salable_salable__`. A denied read stopped. A separate permitted `products_list` returned 200. | The operator’s permission checks were part of the rehearsal. Skill text alone cannot enforce those checks. |
| [Review the proposal](../plugins/salable/references/proposal.md) | Exercise missing app login and a declined proposal before the approved run. | Passed. No remote calls for missing login. No catalogue calls on decline. Independent reads found no catalogue changes. | These were separate negative cases. |
| [Isolate Test Mode](https://salable.app/docs/testing-and-development) | Check credential type privately, read the payment integration and compare the returned workspace with the test organisation on the created product before continuing. | Passed. Empty catalogue at baseline. Connected account present, integration status pending. The product, plan and subscription belonged to the expected test workspace. | An empty list alone cannot identify an environment. Live onboarding was outside scope. |
| [Provision one reviewed offer](../plugins/salable/references/provision.md) | Permit one call each to `products_create`, `entitlements_create` and `plans_save`. Read the expanded plan with `plans_get` and independently check it over REST. | Passed. Reports Lesson 21 → Pro → one flat charge of 1,000 pence in GBP every month, no trial, one linked entitlement named `csv_export`. | One personal plan. Team, usage and credit examples have separate local tests. |
| [Use a test payment](https://docs.stripe.com/testing) | Confirm the sandbox label, CSV export and £10.00 per month. Submit one test purchase. | Passed after the recovery below. One complete cart and one active Stripe-backed subscription for Alex at the reviewed price. No subscription for Sam on this plan. | The corrected Quick Checkout path has a local regression test. We did not start a second fresh cart to retest it remotely. |
| [Check access on the server](https://salable.app/docs/check-entitlements) | Run the [verifier](../examples/reports/verify.mjs) before and after payment and request the protected route directly. | Passed. The exact price, active plan attachment, buyer, currency, cadence and access matched. See the three responses above. | Renewal, cancellation and live payments were outside this exercise. |

## Why we kept the first cart

Salable Quick Checkout returned HTTP 200. Our demo returned 502 because its redirect check only accepted Stripe’s `/c/pay/` path. Before retrying we looked up the cart and subscription. There was one active cart, one item for the approved plan, the same buyer and recipient, monthly GBP terms and no subscription.

Requesting checkout for that cart returned a Stripe sandbox link under `/g/pay/`. We updated the [adapter](../examples/reports/salable.mjs) to validate both paths, the exact HTTPS origin and a test session identifier. The [regression tests](../tests/reports.test.mjs) also reject live links, embedded credentials and unexpected hosts or path segments.

For recovery, a temporary test harness sent the app’s checkout request to the existing cart’s checkout endpoint with the original return addresses. The corrected app returned 303. We opened the sandbox, submitted once and returned to the local app. The first subscription check failed while activation was pending. A later read passed without another purchase or a manual grant.

## Reproducing the checks

Run `sh scripts/check.sh` and `sh scripts/upgrade-check.sh` for the local checks. All 24 tests passed, along with syntax checks, marketplace installation and the simulated upgrade. All 38 teaching tags replayed in order with `sh scripts/replay.sh`.

The local server was stopped. The fixture and subscription remain in Test Mode. For a new exercise follow the [rehearsal checklist](architecture/rehearsal.md) in a fresh workspace. The local marketplace check does not establish a public installation or directory listing.
