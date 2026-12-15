# Feature audit: plugin, REST API and examples

First pass, 15 December 2026, from a fresh Codespace with a Test Mode key. Every call below was a read. Identifiers, keys and raw responses are left out.

## Ways to reach Salable

| Surface | State | Used here |
| --- | --- | --- |
| Hosted MCP server | 43 tools, matching the `observed_tool` column of [api.csv](../../plugins/salable/references/api.csv) | The plugin's eight Skills |
| REST API | 119 operations in the [public OpenAPI spec](https://salable.app/openapi.yaml), matching api.csv one for one | `examples/reports`, and now `scripts/api.sh` for reads from a terminal |
| `@salable/sdk` | Active, used by every official example | Not yet |
| Product YAML import and export | REST only, no MCP tool | Not yet |
| `@salable/cli` | Deprecated on npm, repository archived | Do not teach |

The spec needs no key. `/api/openapi.json` and `/api/openapi.yaml` return an HTML page, not the spec.

## Coverage by area

MCP covers the catalogue. The runtime half of an integration is REST only.

| Area | MCP tools / operations | Skill | Lessons | Offline evidence | Real call in this pass |
| --- | --- | --- | --- | --- | --- |
| catalogue | 30 / 37 | catalogue | 17–23 | `offer.test.mjs` | Product, plan with entitlements, line items, prices and currency options, through MCP and REST |
| access | 9 / 20 | access | 24, 26, 27 | `reports.test.mjs`, `verify.test.mjs` | Entitlement check for a paid and an unknown grantee; owners, grantees, groups, memberships lists |
| checkout | 2 / 19 | checkout | 25 | `verify.test.mjs` | Carts, receipts and payment integration lists. No checkout link created |
| subscriptions | 2 / 18 | subscriptions | 28 | `lifecycle.test.mjs` | Subscription, subscription plan and line item lists |
| usage | 0 / 2 | usage | 29 | `reports.test.mjs` | Usage records list refused until owner, meterSlug and status were supplied |
| tokens | 0 / 3 | tokens | 30 | `reports.test.mjs` | Tokens list (empty) |
| webhooks | 0 / 13 | webhooks | 31 | `webhook.test.mjs` | Events, event types, attempts, webhooks and destinations lists |
| operator, dashboard | 0 / 7 | none | none | none | Deliberately not called: API keys, signing keys and AI conversations return secrets or private data |

## Findings

1. **Workspace state carries over between Codespaces.** The Test Mode organisation still holds the Lesson 21 product and an active subscription from the earlier recorded purchase. `alex_demo` already has `csv_export`. A lesson that expects Alex to start without access will fail on this account. Lessons need either fresh identities or a reset step the learner approves.
2. **An unknown grantee returns 404, not an empty list.** The spec lists 404 only as "Not found". `examples/reports/salable.mjs` already treats 404 as no access, which this pass confirmed against the live API.
3. **Responses match across MCP and REST.** The MCP tool wraps the REST body as `{statusCode, data}`. Field names and pagination (`nextCursor`, `hasMore`) are identical.
4. **Events are recorded with no webhook destination.** Two events exist and nothing receives them. That makes a good first webhooks exercise.
5. **Rate limit headers are visible.** Reads return `x-ratelimit-limit: 100` with remaining and reset values.
6. **Confusing but harmless headers.** Requests with a secret key also return `x-clerk-auth-*` headers saying the token is not a valid JWT. These describe dashboard sign-in, not the API key.
7. **The official examples hardcode identities.** Each `Salable/examples` demo uses a fixed owner and grantee. They show the API calls clearly but skip the server-side identity checks this course teaches. That repository has no licence, so lessons should fetch a pinned commit rather than copy it.
8. **Salable ships its own Claude Code plugin named `salable`.** It has one broad `salable-monetize` Skill on the same MCP endpoint. `install-workspace.sh` already refuses to run beside a second Salable server.

## Verified while building lessons 07–11

Exercised in Test Mode with a rehearsal product, a fresh `user_…` identity and a public receiver, then cleaned up.

1. **Catalogue names are workspace-wide.** Creating a second entitlement called `csv_export` fails with "Entitlement name already exists". Reusing a line item slug fails with "The provided line item slugs are in use".
2. **`plans_save` takes pounds and reads back pence.** A price saved as `10` reads back as `unitAmount: 1000`.
3. **Checkout links grant nothing until paid.** `POST /api/checkout` returns a `checkout.stripe.com` address, and the access check stays unchanged.
4. **Salable-only subscriptions work without Stripe.** `POST /api/subscriptions` is active immediately, grants entitlements and sends webhooks. Invoices and the portal answer `400`: "Salable only subscriptions do not have invoices". The portal also needs `features`.
5. **Two ways to stop.** `PUT …/auto-renew?status=disable` sets `cancelAtPeriodEnd`, and access continues. `POST …/cancel` with `{}` ends access immediately, and the check returns `[]`.
6. **Real webhook deliveries** carry `x-salable-event-id`, `x-salable-signature` (hex HMAC-SHA256 of `timestamp.body`), `x-salable-signature-alg` and `x-salable-timestamp` (ISO). So `examples/reports/webhook.mjs` is right to require the event ID header. The body is `{ id, type, data }`, where `type` uses dots (`subscription.created`), while the subscribable event list uses underscores.
7. **Events name the owner by Salable's internal ID:** `data.subscription.ownerId` holds `owner_…`. `GET /api/owners/{id}` returns the app's own value.
8. **Retries back off.** A delivery that got `404` (receiver down) was retried after about 2 minutes, then 4. Each attempt is visible in `GET /api/event-attempts`.
9. **Resending** (`POST /api/destinations/{id}`) answered `500` while the first delivery was still in progress, and `204` afterwards.
10. **Codespaces resets visibility.** Restarting the server behind a public port made it private again.
11. **Stripe integration status.** This workspace reports its payment integration as `pending`, so a card checkout may not complete. Lessons 09 and 11 offer Salable-only subscriptions as a declared fallback.

## Verified while building lessons 12–15

1. **Seats.** A per-seat subscription created with no grantee gets an empty group, found with `GET /api/groups?owner=…`. The group's size limit is the seat quantity. Adding past it answers `400` with "This group has reached its maximum number of grantees (N) allowed by its plans". A replace keeps the count. `PUT /api/subscription-plans/{id}/seats` refuses to go below the number of members.
2. **A seat can be anything.** `report_…` and `device_…` grantees added to a team's group received the team's rights immediately.
3. **`GET /api/subscriptions` accepts `expand=subscriptionPlans`**, which returns each plan's `planId`, `seats` and `groupId`.
4. **New line items reach only new subscriptions.** After Pro gained a meter, a token line item and a new entitlement, an earlier subscriber received the entitlement at once but no meter and no credits. Their usage answered `404`.
5. **The access check lists meters and tokens** as `{ type: 'meter' | 'token', value }`, alongside entitlements.
6. **Usage is queued.** `POST /api/usage/record` answers `204`, and `usage-records` showed the count about 30 seconds later. `usage-records` requires `meterSlug` and `status` (for example `status=current`). Without them it answers `400`.
7. **Idempotency.** The same key and body answers `204` with `idempotent-replayed: true` and counts once. The same key with a different body answers `409`.
8. **Usage after a plan change is dropped silently.** After Pro was replaced with Team, usage to Pro's meter still answered `204`, and the count never moved.
9. **Token overage.** With 40 credits left, spending 45 answered `204` and left −5. The next spend answered `422 Insufficient token balance`.
10. **Plan change.** `PUT /api/subscriptions/{id}/items` with `replace` keeps the owner, the group, the expiry and the leftover credits (their source becomes `null`). Rights swap at once.
11. **Tool gap found in rehearsal.** An empty shell variable shifted `--grantee` into `--owner`, creating a subscription owned by `--grantee`. `scripts/labs/test-subscription.mjs` now refuses flag values that start with `--`.

## Not yet exercised

- A paid Stripe test checkout, invoices for it, and the billing portal on a Stripe subscription.
- Buying a one-off credit pack.
- YAML import.
- `@salable/sdk` calls and the six official example apps.
- The 7 catalogue operations without MCP tools, including YAML import and export.

## Reproduce

```sh
sh scripts/api.sh spec
sh scripts/api.sh ops usage
sh scripts/api.sh show get /api/usage-records
sh scripts/api.sh get '/api/entitlements/check?granteeId=sam_demo&owner=sam_demo'
```
