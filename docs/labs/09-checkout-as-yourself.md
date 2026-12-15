<!-- lesson needs=key,app,billing,state:pro_plan_id check=tests/labs/billing.test.mjs live=scripts/labs/l09.live.mjs quiz=yes feature=checkout -->
# Lesson 09 — Checkout as the signed-in user

[Use Salable](README.md) · Lesson 9 of 19 · About 30 minutes · Needs the app connected to Salable · Uses Stripe's test mode

## The situation

Alex wants Pro. The app needs to send Alex to pay, *as Alex*, and then let them in once Salable says the payment worked. Two things commonly go wrong here:

- The app trusts the browser about who is paying.
- The app treats "returned from Stripe" as "paid".

## Predict

Alex pays, and Stripe sends Alex back to `/billing/return?status=success`. Can the export be unlocked at that moment, based on the address alone?

## Read the code first

```sh
grep -n -A 40 'async function startCheckout' examples/reports-app/billing.mjs
```

Notice:

1. **The plan and the person come from the server.** The plan comes from your lesson state, and the owner and grantee from the session. The form posts nothing but an optional `again=yes`. A tampered form can't buy a different plan, or buy for someone else. The offline test proves it by posting `planId` and `owner` fields and showing they are ignored.
2. **Already subscribed? No second checkout.** The app lists the user's subscriptions first.
3. **A pending checkout is remembered for 30 minutes.** A second click explains the situation instead of starting another purchase. Two paid checkouts make two subscriptions, and two charges.
4. **The link must be Stripe's.** Any other address is refused.
5. **The return page proves nothing.** It asks Salable, and refreshes every 3 seconds until Pro is active.

So the answer to the prediction is **no**. Anyone can type that address.

## Switch it on

```sh
sh scripts/lesson.sh 09 apply
```

## Buy Pro as Alex

1. Sign in as Alex, then choose **Upgrade to Pro · £10 a month**.
2. On Stripe's page use the test card `4242 4242 4242 4242`, any future date, any CVC and any postcode. No real money moves in Test Mode.
3. You return to **Waiting for Salable to activate Pro…**. After a few seconds it becomes **Pro is active**.
4. Download the CSV. It works for Alex.
5. Sign in as Sam and try the export. It is still refused, because Alex's personal plan grants nothing to Sam.

**Activation takes a moment.** Stripe tells Salable, Salable creates the subscription, and only then does the check return `csv_export`. Never pay again because the page says "waiting". Read [docs/test-purchase.md](../test-purchase.md) to see what to check instead.

### If Stripe isn't set up in your workspace

A new Test Mode workspace may not have finished connecting Stripe. Your dashboard then shows the payment integration as pending, and Stripe's page may refuse to take payment. You can still finish the lesson by creating a **Salable-only** subscription: a real Test Mode subscription made without Stripe. It grants entitlements and sends webhooks like any other, but it has no card, no invoices and no payment portal.

```sh
node scripts/labs/test-subscription.mjs --plan "$(node scripts/labs/state.mjs get pro_plan_id)" --owner ALEX_ID --grantee ALEX_ID
```

It shows exactly what it will create, and creates it only when you type `yes`. Then reload the return page.

> **Ask Claude:** "/salable:checkout Review the checkout in examples/reports-app/billing.mjs. Could a user buy for someone else, buy twice by accident, or be let in before Salable confirms? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 09 check --live
```

It confirms that each buyer has exactly one live subscription and `csv_export`, and that people who didn't buy have not gained it. If it reports two subscriptions for one person, a checkout was paid twice. Lesson 11 shows how to cancel the extra one.

## What you learned

- Owner, grantee and plan come from your server, never from the form.
- Check for an existing subscription, and for a recent checkout, before starting a new one.
- A return URL is a page, not proof. Ask Salable, and wait for activation.
- Salable-only subscriptions are a way to test access without a card. Say clearly when you use one.

**Next:** [Lesson 10 — Hear from Salable: a public webhook](10-public-webhook.md)
