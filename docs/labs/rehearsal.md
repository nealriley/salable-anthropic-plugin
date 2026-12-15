# Rehearsal record

What was proved before the first walkthrough, and how. Each lesson was rehearsed against the Salable API in a Test Mode workspace, using a separate product, "Reports (rehearsal)", and fresh app identities. The product was archived afterwards, and every subscription it made was cancelled. The detailed API findings are in [the audit](../audit/feature-matrix.md).

## Proved live, in Test Mode

| Lessons | What ran | Result |
| --- | --- | --- |
| 01–06 | Every live check, the quiz in a real terminal | Pass |
| 07 | Pro created through the plugin's tools; workspace-wide name clashes reproduced | Pass |
| 08 | The gate, through the Codespaces proxy and directly | `403` before paying, `200` after, `503` when Salable is unreachable (offline) |
| 09 | Checkout link created (`checkout.stripe.com`), pending checkout refused, return page waits for Salable | Pass, activated with a Salable-only subscription |
| 10 | Public port, destination created through the API, ping, `subscription.created`, resend handled as a duplicate, delivery failed while stopped, then retried | Pass. Real headers and body shape recorded, owner resolved through `/api/owners` |
| 11 | Stop renewing, keep renewing, cancel now (with confirmation), a forged subscription ID refused | Pass on a Salable-only subscription |
| 12 | Team bought by seat, members added, sixth person refused, replace, seats lowered (refused) and raised | Pass. A report and a device also held seats |
| 13 | Usage recorded with keys, replay counted once, missed record retried | Pass. Usage to a meter the plan no longer has answers `204` and is dropped, so the app checks first |
| 14 | Credits spent once per request, refusal before overspending | Pass. Salable allows an overage, which is reproduced and explained |
| 15 | Pro replaced by Team in place | Pass. Owner and group kept, rights swapped |
| 16 | Planted case diagnosed with curl only, then repaired | Pass. Salable refuses email grantees, so the case uses a display name |
| 17 | Quiz only | — |
| 18 | Example fetched at a pinned commit, imported, checked, removed, imported again | Pass |
| 19 | Comparison windows opened by a stand-in tmux | Offline only |

`sh scripts/check.sh` runs 79 offline tests, including a stand-in Salable built from these findings. `sh scripts/upgrade-check.sh` passes.

## Not proved yet

These need a person at a browser, and are the first things to watch in the walkthrough:

1. **A Stripe card payment** (lessons 09, 11, 12 and 15). This workspace's payment integration reports `pending`. Creating a checkout link works; nobody has paid one yet. The lessons offer Salable-only subscriptions as a declared fallback.
2. **Invoices and the payment portal on a Stripe subscription** (lesson 11). Only the Salable-only refusal (`400`) was seen.
3. **The dashboard's webhook screens** (lesson 10). The destination was created through the API. The lesson's dashboard steps are written from the API's fields.
4. **Two real Claude sessions side by side** (lesson 19). The windows open; the comparison itself is the learner's.
5. **Proration on a paid plan change** (lesson 15).
6. **Buying a one-off credit pack** (lesson 14, offered as an exercise).

## Notes for the walkthrough

- Lessons 07, 12, 13 and 14 create catalogue records. Their names must be unique across the workspace. The rehearsal used names ending in `_r`, and left the entitlements `team_reports` and `ai_summary` in place for reuse, which lesson 07 teaches.
- Codespaces sets a port back to private when its server restarts. `sh scripts/app.sh start` warns about this.
- Sessions live in the app's memory, so restarting the app signs everyone out.
