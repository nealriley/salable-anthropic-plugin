# Plan: a hands-on Salable track

Status: being built on branch `rebuild-lesson-catalogue`. The 43 tagged lessons stay untouched. Lessons 02–08 and 33–43 become the "Build the plugin" track. Lessons 09–16 stay as an optional pricing deep dive.

## The outcome

By the last lesson the learner has a working **Reports** app that they can sign up to and log in to, with Salable built in correctly:

- Anyone signed in reads the monthly report for free.
- **Pro**, £10 a month for one person, unlocks CSV export.
- **Team**, a per-seat plan, gives every member of a group the same rights.
- Exports beyond an allowance are metered, and AI summaries spend prepaid credits.
- A billing page offers the customer portal, invoices, cancellation and auto-renew.
- A public webhook endpoint keeps the app in step with Salable.
- Every protected action is checked on the server, against the identity of the signed-in user.

The starter app ships with real sign-up and login: email and password with a scrypt hash, and an HttpOnly session cookie. That way, lessons spend their time on Salable rather than on building authentication. The current HTTP Basic demo is retired. Each lesson then adds one part of Salable to the same app.

## Lesson order

Each lesson follows the pattern of lesson 01: a scenario, a prediction, a hands-on step, a check and a recap. Terminal steps run in a practice pane beside Claude.

| # | Lesson | What the learner can do afterwards |
| --- | --- | --- |
| **1: Orientation (no key)** | | |
| 1 | Meet the app and the support ticket | Run the starter app, sign up as two people, and decide who should get the export |
| 2 | The map of Salable | Name the catalogue, the customers and the runtime, and pick MCP, REST or the dashboard for a given job |
| 3 | Read the spec from a terminal | Use `api.sh ops/show/schema` to find "can Alex export?" and predict the 404 |
| **2: Read a real workspace** | | |
| 4 | First calls | Call curl next to `/salable:catalogue`, and read pagination, rate limits and a 401 |
| 5 | Anatomy of an offer | Trace plan → line item → price → currency option and find where £10 is stored (1000 pence) |
| 6 | Who has access | Tell owner from grantee, and show that a new identity gets 404 rather than an error |
| **3: Sell one thing** | | |
| 7 | Design and create Pro | Decide personal or team with `/salable:pricing`, then propose exactly, approve, create and confirm with curl |
| 8 | Protect the download | Connect the app and see that everyone is still denied, including a direct request |
| 9 | Checkout as the signed-in user | Pay with a Stripe test card as a new user, see the activation delay, and learn not to retry |
| 10 | Hear from Salable: a public webhook | See below |
| 11 | The billing page | Use the portal, invoices, cancellation at the end of the period, auto-renew and the past-due grace period |
| **4: More ways to charge, in the same app** | | |
| 12 | Seats: a seat is whatever you choose | See below |
| 13 | Usage | Record exports above an allowance with an idempotency key, and fix the `usage-records` 400 from the spec |
| 14 | Credits | Spend AI-summary credits, race for the last credit, and receive the token webhooks |
| 15 | Change plan | Upgrade Pro to Team, then check proration and which rights change |
| **5: Operate** | | |
| 16 | Diagnose a missing export | Follow events, delivery attempts, the subscription and the grantee to find the first record that disagrees |
| 17 | Before you go live | Live keys, onboarding, a "copy to live" review. Explained only, no live writes |
| **6: Compare** | | |
| 18 | Salable's own examples | Set one up automatically after approval, then spot its hardcoded identity and compare it with your app |
| 19 | With and without the plugin | Run the same task in a second, clean Claude session and compare |

## Lesson 10: a public webhook endpoint

**Outcome:** a real Salable event reaches the learner's own app within seconds. The signature is verified, the app acts on it once, and the learner has seen a delivery succeed, fail, be retried and be resent.

1. **Receiver.** The app starts a separate receiver on port 4319 that accepts only `POST /webhooks/salable`, with a 64 KB body limit. Port 4318, where the app itself runs, stays private. A log pane shows each request: time, event type, verdict and response code. It never shows bodies or secrets.
2. **Make it public, with consent.** Claude shows `gh codespace ports visibility 4319:public -c "$CODESPACE_NAME"` and the resulting address, `https://$CODESPACE_NAME-4319.app.github.dev/webhooks/salable`, and waits for approval. The learner then sends an unsigned curl request from outside and sees `401` in the log. That proves the URL is reachable and that verification works.
3. **Open the dashboard.** In the Salable dashboard (Test Mode), the learner opens the Webhooks page, creates a destination with that address and chooses subscription and token events. They paste the signing secret into a hidden terminal prompt, never into the chat. It's stored in a 0600 file outside the repository.
4. **Ping.** The ping arrives and is verified. The log lists the header names Salable actually sent. This settles whether our handler's assumed `x-salable-event-id` header exists.
5. **A real event.** A new user completes checkout. `subscription.created` arrives and the app unlocks right away instead of waiting for its next check.
6. **Resend.** Resending from the dashboard arrives again and is recognised as a duplicate: `204`, with no second effect.
7. **Failure.** With the receiver stopped, the attempts appear as failed in the dashboard and in `event-attempts`. When it restarts, the retry succeeds.
8. **Close.** The port is set back to private, the learner sees the next delivery fail, and is offered deletion of the destination, which needs approval. `setup.sh` warns whenever a port has been left public.

## Lesson 12: a seat is whatever you choose

A seat is one grantee in a group, and a grantee ID is any string the app chooses. The lesson first sells Team as five **people**. The exercise then remodels the same plan three ways and predicts the effect on billing and access for each:

- a seat per **shared report** (`report_q3`), where access follows the item, not the person
- a seat per **device or installation** (`device_…`)
- a seat per **project or workspace** (`project_…`)

New identities show the boundaries: a sixth member is refused, a replacement keeps the count at five, and someone from another team is refused. Notes: only plans with a per-seat line item get a group, the seat quantity and the members are managed separately, and an `add` can't use a seat freed by a `remove` in the same batch.

## What learners will need guidance on

Each point is placed in the lesson where it first matters.

- Owner (who pays) is different from grantee (who uses). Groups exist only on per-seat plans.
- Prices are saved in major units and read back in minor units: £10 is saved as 10 and read as 1000.
- Test and Live are separate worlds with separate keys. Secret keys belong on the server only.
- A 404 from the entitlement check means "no such grantee", not an outage.
- A successful payment doesn't mean immediate access. Wait, read the cart and subscription again, and never retry a purchase.
- Webhook event names differ by place: `subscription_created` in the API's enum, `subscription.created` in deliveries.
- Each destination has its own signing secret. `GET /api/signing-keys` creates a key, so it is not a harmless read. `api.sh` blocks it.
- Usage and credit writes need idempotency keys, and a key lasts 24 hours.
- Past-due access depends on a product setting.
- MCP manages the catalogue. The running app uses REST.
- The API allows 100 requests per window. The `x-clerk-auth` headers in responses can be ignored.

## Identities

Lessons carry on with Alex and Sam. Whenever a case has to be proved (lessons 6, 9, 12 and 18), the runner creates fresh identities such as `alex_<random>`, because the shared Test Mode account remembers earlier purchases.

## Build milestones

Each milestone ends with `sh scripts/check.sh` and `sh scripts/upgrade-check.sh` passing, then one commit.

| Milestone | Contents |
| --- | --- |
| M0 | Audit, `scripts/api.sh`, this plan, the track index |
| M1 | `examples/reports-app`: sign-up, login and sessions, using the Codespaces origin |
| M2 | Practice pane (`scripts/practice.sh`), lesson runner (`scripts/lesson.sh`), port helper (`scripts/port.sh`) |
| M3 | Lessons 01–06 |
| M4 | Lessons 07–11, including the public webhook |
| M5 | Lessons 12–15 |
| M6 | Lessons 16–19 |
| M7 | A full rehearsal of every lesson in Test Mode against a separate "Reports (rehearsal)" product, written up in `docs/labs/rehearsal.md` |

Seats, usage and credits are rehearsed with Salable-only subscriptions (`POST /api/subscriptions`), which need no card. Stripe test purchases are rehearsed in a browser where possible. Otherwise they are proved during the walkthrough.

## Walkthrough feedback loop

1. Start from a clean Codespace, or run `sh scripts/setup.sh` again.
2. The maintainer plays the learner. Claude guides and records friction in `docs/walkthrough/friction-log.md`: lesson, step, what happened, severity and proposed fix. Typing "feedback: …" adds an entry at any time.
3. `node scripts/walkthrough-report.mjs` summarises the lesson progress log and the local session transcript for each lesson: time, turns, tool calls, permission prompts, failed checks and errors. Keys, sign-in links and checkout URLs are removed from the output, and the transcript is never committed.
4. Triage the log into must fix, should fix and later. Fix by theme and rerun the affected checks.
5. Walk through the changed lessons again. Stop when a pass produces no must-fix items.
