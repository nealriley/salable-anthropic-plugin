<!-- lesson needs=key,app,billing check=tests/labs/billing.test.mjs live=scripts/labs/l11.live.mjs quiz=yes feature=billing -->
# Lesson 11 — The billing page

[Use Salable](README.md) · Lesson 11 of 19 · About 25 minutes · Needs a subscription from lesson 09

## The situation

Alex has Pro. Now Alex wants to see invoices, update the card, and maybe stop paying. Every product that charges needs a page for this, and it has to be safe. Alex must never be able to cancel Sam's subscription.

## Predict

Alex chooses "stop renewing". Can Alex still download the CSV the next morning?

## Switch it on

```sh
sh scripts/lesson.sh 11 apply
```

Sign in as Alex. The home page now links to **Billing**.

## Two ways to stop, and they are different

| Action | API | What happens |
| --- | --- | --- |
| **Stop renewing** | `PUT /api/subscriptions/{id}/auto-renew?status=disable` | Alex keeps Pro until the end of the period they paid for, then it ends. They can undo it with **Keep renewing**. |
| **Cancel now** | `POST /api/subscriptions/{id}/cancel` | Pro ends immediately. The export is refused straight away. |

Most people who say "cancel" mean "stop renewing". So the page offers that first, and asks for confirmation before cancelling now. The answer to the prediction is **yes**: Alex keeps the export until the period ends.

Try both on a test subscription:

1. Choose **Stop renewing**. The page now says *Ends at the end of this period*. The export still works.
2. Choose **Keep renewing** to undo it.
3. Choose **Cancel now** and confirm. The export is refused at once. If your receiver from lesson 10 is running and public, a `subscription.cancelled` arrives too.

## Invoices and payment details

- **Invoices** come from `GET /api/subscriptions/{id}/invoices`. The page shows the number, status and amount, with a link to Stripe's copy.
- **Update payment details** asks Salable for a Stripe billing portal session (`POST /api/subscriptions/{id}/portal`) and sends Alex there. The app checks the address is Stripe's before redirecting.

A **Salable-only** subscription (lesson 09's fallback) has neither. Salable answers `400`, because there is no Stripe customer, and the page says so plainly instead of showing an error.

## Safe by construction

Read how every action starts:

```sh
grep -n -A 4 -E 'async function (manageable|owned)' examples/reports-app/billing.mjs
```

`owned` runs before every billing action. It lists the subscriptions the signed-in user may manage (their own, and later their teams') and confirms the ID from the form is one of them. A forged form with Sam's subscription ID gets `404`, and Salable is never asked. The offline test proves this.

> **Ask Claude:** "/salable:subscriptions Alex wants to stop paying but keep access until the end of the month. Which call is that, and how is it different from cancelling? Then review the billing routes in examples/reports-app/billing.mjs. Don't change anything."

## Check

```sh
sh scripts/lesson.sh 11 check --live
```

It lists each of your users' subscriptions with their renewal state, and their invoices where Stripe was used.

## What you learned

- "Stop renewing" keeps access until the period ends. "Cancel now" removes it at once. Offer the gentler one first.
- Confirm that a subscription belongs to the signed-in user before acting on it.
- The portal and invoices exist only for subscriptions paid through Stripe.

**Next:** Lesson 12 — Seats: a seat is whatever you choose, coming in the next update.
