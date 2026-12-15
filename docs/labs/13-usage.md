<!-- lesson needs=key,app,billing,state:meter_slug check=tests/labs/growth.test.mjs live=scripts/labs/l13.live.mjs quiz=yes feature=usage -->
# Lesson 13 — Usage: charge for what's used

[Use Salable](README.md) · Lesson 13 of 19 · About 35 minutes · Writes to Test Mode

## The situation

Exports are cheap to run, but a few customers export thousands a month. You decide that Pro includes **100 exports a month, and then charges 5p each**. That is **usage-based** (metered) billing. Your app tells Salable what happened, and the invoice at the end of the period charges for it.

## Predict

The app sends "+1 export" to Salable, but the network drops before the answer arrives, so the app sends it again. How many exports are billed?

## Design it

> **Ask Claude:** "/salable:pricing Add usage to Pro: 100 exports a month included, then 5p per export, graduated. Pro stays £10 a month."

The design is a **metered** line item on Pro, with a **meter** slug (say `exports`) and graduated tiers:

| Exports this month | Price each |
| --- | --- |
| 1–100 | £0.00 |
| 101 and up | £0.05 |

Build it with `/salable:catalogue`. When you read it back, the second tier says `"unitAmount": 5`: pence again. Save the meter slug:

```sh
node scripts/labs/state.mjs set meter_slug exports
```

**Existing subscribers don't get new line items.** In our rehearsal, a subscription created before Pro gained the meter received Pro's new *entitlements* immediately, but not the meter. Its usage answered `404`. Only new subscriptions include the meter. Plan for this before you change a plan people already pay for: ask `/salable:subscriptions` how to move existing subscribers.

## Switch it on

```sh
sh scripts/lesson.sh 13 apply
```

You need a Pro subscription created *after* the meter was added. Buy one as a new user, or use `test-subscription.mjs` from lesson 09.

## Try it

1. Export twice. Read the log:

   ```sh
   sh scripts/app.sh logs 4
   ```

   `usage exports +1 for user_…: 204 → recorded`
2. The home page shows **Exports this period**. It may lag by up to a minute, because Salable queues usage and counts it shortly afterwards.
3. Read it yourself. `status` is required, and so is `meterSlug`. Without them the API answers `400`:

   ```sh
   sh scripts/api.sh get "/api/usage-records?owner=ALEX_ID&meterSlug=exports&status=current"
   ```

## Read the code

```sh
grep -n -A 30 'async function exported' examples/reports-app/metering.mjs
```

1. **Every export gets an ID first**, and that ID is the `Idempotency-Key`. A retry with the same key is counted once. Salable marks the retry with `idempotent-replayed: true`. Reusing a key with a *different* body gets `409`. So the answer to the prediction is **one**.
2. **The download never waits for billing.** The CSV is sent first. If recording fails, the job stays `pending` and is retried on the next export.
3. **Check that the meter applies.** The access check lists meters as well as rights: `{ "type": "meter", "value": "exports" }`. When the payer's plan has no such meter, the app doesn't send usage at all.

Point 3 matters because of something we found in rehearsal. After a subscription switched from Pro to Team (lesson 15), usage sent to `exports` still got `204`, but the count never moved. **Salable accepted it and dropped it.** A `204` means "queued", not "billed".

> **Ask Claude:** "/salable:usage Review examples/reports-app/metering.mjs exported(). Could an export be billed twice, or not at all? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 13 check --live
```

It shows the meter on Pro, how many exports were recorded, and anything still pending.

## What you learned

- Usage is billed after the fact, from what your app reports.
- Give each billable event its own ID, and send it as the `Idempotency-Key`. Retry with the same key.
- Never hold up the product for billing. Keep unsent records, and retry them.
- `204` means queued. Check the meter applies, and read `usage-records` to confirm.
- New line items reach new subscriptions only.

**Next:** [Lesson 14 — Credits: paid in advance](14-credits.md)
