<!-- lesson needs=key,app,billing,state:token_slug check=tests/labs/growth.test.mjs live=scripts/labs/l14.live.mjs quiz=yes feature=credits -->
# Lesson 14 — Credits: paid in advance

[Use Salable](README.md) · Lesson 14 of 19 · About 30 minutes · Writes to Test Mode

## The situation

You add an **AI summary** of the report. Each one costs you real money to generate, so you don't want to bill afterwards, as with usage. Instead Pro includes **50 credits a month**, and a summary costs **2 credits**. Credits are paid for in advance and spent as they're used. Salable calls them **tokens**.

## Predict

Alex has 1 credit left and asks for a summary costing 2. Salable is asked to spend 2. What does it do: refuse, spend 1, or spend 2 and leave Alex at −1?

## Design it

> **Ask Claude:** "/salable:pricing Pro should include 50 AI summary credits a month that reset each period, plus a new ai_summary right. A summary costs 2 credits."

The design is a **token** line item on Pro: a token slug (say `ai_credits`), 50 a period, resetting each period. Build it with `/salable:catalogue`, then save the slug:

```sh
node scripts/labs/state.mjs set token_slug ai_credits
```

As with the meter in lesson 13, only subscriptions created after this change receive credits.

## Switch it on

```sh
sh scripts/lesson.sh 14 apply
```

## Try it

1. As a Pro user created after the change, open the report. It shows **Credits: 50** and an **AI summary** button.
2. Choose it. You get a summary, and 48 credits.
3. Press the browser's back button and submit the same form again. *Already paid for: no credits were spent again.*
4. Look at the balance yourself:

   ```sh
   sh scripts/api.sh get "/api/tokens/balance?owner=ALEX_ID&token=ai_credits"
   ```

## The surprise: overage

We tested the prediction live. With 40 credits left, spending 45 **succeeded**, and the balance became **−5**. Only after that, at zero or below, did Salable answer `422 Insufficient token balance`. Salable's reference describes it this way: "Partial consumption is allowed if the current positive balance cannot cover the specified amount with the difference tracked as an overage."

So the answer is **spend 2, leaving −1**, unless your app stops it first. Reports never overspends: it reads the balance and refuses when it's below the cost. It still handles `422`, for the case where two requests race for the last credits.

## Read the code

```sh
grep -n -A 25 'async function summary' examples/reports-app/metering.mjs
```

- **The form carries a one-time request ID**, and that ID is the `Idempotency-Key`. A double click spends once.
- **The right comes before the balance.** Only someone with `ai_summary` from an owner can spend that owner's credits. Sam can't use Alex's form.
- **Check, then spend, then handle every answer:** `204` spent, `422` out of credits, `409` already in progress, anything else "couldn't confirm".

> **Ask Claude:** "/salable:tokens Review summary() in examples/reports-app/metering.mjs. What happens with two tabs and 3 credits left? Don't change anything."

**Going further:** a one-off **credit pack**, such as 100 credits for £5, is a token line item on a one-off plan. Ask `/salable:pricing` to design one. We have not rehearsed buying one, so treat it as an exercise.

## Check

```sh
sh scripts/lesson.sh 14 check --live
```

It fails if anyone's balance has gone below zero.

## What you learned

- Credits are paid for in advance and spent as they're used. Usage is billed afterwards.
- Salable lets a positive balance go negative (an overage). If you don't want that, check before spending.
- One request ID per action, sent as the `Idempotency-Key`, so a repeat spends once.

**Next:** [Lesson 15 — Change plan](15-change-plan.md)
