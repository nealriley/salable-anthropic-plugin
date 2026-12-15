# Use Salable: a hands-on track

> “Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads.”

This track starts with a small Reports app that already has sign-up and login. One lesson at a time, you add Salable to it until it sells a personal plan, team seats, metered exports and prepaid credits, and receives webhooks on a public URL. Every protected action is checked on the server, using the identity of whoever is signed in.

You work in two panes. Claude is on the left. On the right is a practice terminal where you run `curl` against the [Salable REST API](https://salable.app/openapi.yaml). Claude may type a command into your pane, but it never presses Enter. You do.

Everything runs in Salable **Test Mode**. No real money moves. The [design notes](../plans/lesson-rebuild.md) explain why the track is ordered this way. The original [build history](../../README.md#follow-the-build) is unchanged.

## Lessons

Run `sh scripts/lesson.sh NN` in the practice pane to start a lesson and check your work.

| # | Lesson | You will be able to |
| --- | --- | --- |
| **Orientation** | | *No Salable key needed* |
| 01 | [Meet the app and the support ticket](01-meet-the-app.md) | Decide who should get the export, before writing any code |
| 02 | [The map of Salable](02-map-of-salable.md) | Choose the plugin, `curl` or the dashboard for a job |
| 03 | [Read the spec from a terminal](03-read-the-spec.md) | Find an operation and predict its errors |
| **Read a real workspace** | | |
| 04 | [First calls](04-first-calls.md) | Compare a `curl` response with the plugin's answer |
| 05 | [Anatomy of an offer](05-anatomy-of-an-offer.md) | Find where £10 lives and why it reads 1000 |
| 06 | [Who has access](06-who-has-access.md) | Tell an owner from a grantee, and a 404 from an outage |
| **Sell one thing** | | |
| 07 | [Design and create Pro](07-design-and-create-pro.md) | Propose, approve and verify a catalogue change |
| 08 | [Protect the download](08-protect-the-download.md) | Gate a feature on the server |
| 09 | [Checkout as the signed-in user](09-checkout-as-yourself.md) | Buy as yourself and wait for activation without retrying |
| 10 | [Hear from Salable: a public webhook](10-public-webhook.md) | Receive, verify and deduplicate real events |
| 11 | [The billing page](11-billing-page.md) | Offer the portal, invoices, cancellation and renewal |
| **More ways to charge** | | |
| 12 | [Seats: a seat is whatever you choose](12-seats.md) | Sell per person, per report, per device or per project |
| 13 | [Usage: charge for what's used](13-usage.md) | Bill exports above an allowance, exactly once |
| 14 | [Credits: paid in advance](14-credits.md) | Spend prepaid AI-summary credits safely |
| 15 | [Change plan](15-change-plan.md) | Upgrade from Pro to Team and check what changes |
| **Operate** | | |
| 16 | [Diagnose a missing export](16-diagnose.md) | Find the first record that disagrees |
| 17 | [Before you go live](17-before-live.md) | Know what changes in Live Mode |
| **Compare** | | |
| 18 | [Salable's own examples](18-salable-examples.md) | Spot what a quick start leaves out |
| 19 | [With and without the plugin](19-with-and-without.md) | See what the plugin adds to Claude |

What has been proved live, and what is still open, is in the [rehearsal record](rehearsal.md).
