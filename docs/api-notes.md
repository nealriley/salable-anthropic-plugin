# Salable API notes

How the Salable API behaved when we called it in Test Mode in December 2026. Use these notes with the [official documentation](https://salable.app/docs) and the [OpenAPI spec](https://salable.app/openapi.yaml). When they disagree, the live API wins: check it again with `sh scripts/api.sh`.

## Ways to reach Salable

| Surface | What it covers | Used here |
| --- | --- | --- |
| Hosted MCP server, `https://salable.app/api/mcp` | 43 tools, mostly the catalogue | The plugin's eight Skills |
| REST API | 119 operations, listed one per row in [api.csv](../plugins/salable/references/api.csv) | `scripts/api.sh` and your own server code |
| [`@salable/sdk`](https://www.npmjs.com/package/@salable/sdk) | A typed client for the REST API | Salable's [example apps](https://github.com/Salable/examples) |
| Product YAML import and export | `POST /api/products/import`, `GET /api/products/export/{id}` | REST only |

`@salable/cli` is deprecated. The spec needs no key. `/api/openapi.json` and `/api/openapi.yaml` return an HTML page, not the spec.

Coverage by the hosted MCP tools, out of the REST operations in each area: catalogue 30 of 37, access 9 of 20, checkout 2 of 19, subscriptions 2 of 18, usage 0 of 2, tokens 0 of 3, webhooks 0 of 13. The runtime half of an integration is REST.

## Catalogue

- **Entitlement names and line item slugs are unique across the whole workspace.** A second `csv_export` fails with "Entitlement name already exists". A reused slug fails with "The provided line item slugs are in use". List first, and reuse a name when it means the same right.
- **Units differ by route.** The `plans_save` tool takes major units (`10` for £10). YAML imports take minor units (`2000` for $20). Both read back in minor units.
- **New line items reach new subscriptions only.** After a plan gained a meter, credits and an entitlement, an existing subscriber received the entitlement immediately, but no meter and no credits.
- Deleting an unsubscribed product frees its slugs, so the same YAML can be imported again.

## Access

| Situation | `GET /api/entitlements/check` answers |
| --- | --- |
| Grantee never seen | `404 {"title":"Not found"}` |
| Known grantee, no active rights | `200` with `"entitlements": []` |
| Rights under a different owner | `404` |
| No `owner` passed | `200`, with rights from every owner |
| Cancelled subscription | `200` with `[]` |
| Invalid key | `401 {"title":"Unauthenticated"}` |

The answer lists meters and tokens alongside entitlements, as `{ "type": "meter" | "token" | "entitlement", "value": … }`. Salable refuses an email address as a grantee: "Provided value cannot be an email address".

## Checkout and subscriptions

- `POST /api/checkout` returns a `checkout.stripe.com` link. The link alone grants nothing.
- `POST /api/subscriptions` creates a Salable-only subscription, active immediately, with no Stripe. It grants rights and sends webhooks. Its invoices and portal answer `400`.
- `GET /api/subscriptions` accepts `expand=subscriptionPlans`, which adds each plan's `seats` and `groupId`. Its `owner` filter takes your own owner value.
- `PUT /api/subscriptions/{id}/auto-renew?status=disable` keeps access until the period ends. `POST /api/subscriptions/{id}/cancel` with `{}` ends it at once.
- `PUT /api/subscriptions/{id}/items` with `replace` keeps the owner, the group and the billing period, and swaps rights at once.

## Seats

- A per-seat subscription created with no grantee gets an empty group (`GET /api/groups?owner=…`). The group's limit is the seat quantity.
- Adding past the limit answers `400`: "This group has reached its maximum number of grantees (N) allowed by its plans". Lowering seats below the member count is refused.
- A grantee can be any ID. A `report_…` and a `device_…` each received the team's rights.

## Usage and credits

- `POST /api/usage/record` answers `204` and counts about 30 seconds later. `GET /api/usage-records` needs `owner`, `meterSlug` and `status` (for example `status=current`).
- The same `Idempotency-Key` and body answers `204` with `idempotent-replayed: true` and counts once. The same key with a different body answers `409`.
- **Usage to a meter that is no longer on the plan answers `204`, and is never counted.** Check that the access response lists the meter before sending usage.
- **A credit spend may take a positive balance below zero.** With 40 left, spending 45 succeeded and left −5. The next spend answered `422 Insufficient token balance`. Check the balance first if you never want an overage.

## Webhooks

- A delivery carries `x-salable-event-id`, `x-salable-signature` (hex HMAC-SHA256 of `` `${timestamp}.${rawBody}` ``), `x-salable-signature-alg` and `x-salable-timestamp` (ISO). Accept timestamps within five minutes. Salable waits 15 seconds for a reply.
- The body is `{ id, type, data }`. Types use dots (`subscription.created`). The list of events you subscribe to uses underscores (`subscription_created`).
- Events name the owner by Salable's internal `owner_…` ID. `GET /api/owners/{id}` returns your own value.
- Failed deliveries were retried after about 2 minutes, then 4. Each attempt is listed by `GET /api/event-attempts`. Resending (`POST /api/destinations/{id}`) answered `500` while the first delivery was still in progress.

## General

- The rate limit is 100 requests per window, reported in `x-ratelimit-*` headers.
- `x-clerk-auth-*` headers describe dashboard sign-in, not your API key, and can be ignored.
- `GET /api/signing-keys` creates a key if none exists, so `scripts/api.sh` refuses it.
