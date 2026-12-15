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

## Not yet exercised

- Any write: checkout link, cart, usage record, token consumption, subscription change, webhook destination, YAML import. Each needs an exact proposal and approval in Test Mode.
- `@salable/sdk` calls, the six official example apps and webhook signature verification against a real delivery.
- The 7 catalogue operations without MCP tools, including YAML import and export.

## Reproduce

```sh
sh scripts/api.sh spec
sh scripts/api.sh ops usage
sh scripts/api.sh show get /api/usage-records
sh scripts/api.sh get '/api/entitlements/check?granteeId=sam_demo&owner=sam_demo'
```
