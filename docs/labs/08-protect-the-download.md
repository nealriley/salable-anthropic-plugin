<!-- lesson needs=key,app,state:pro_plan_id check=tests/labs/billing.test.mjs live=scripts/labs/l08.live.mjs quiz=yes feature=gate -->
# Lesson 08 — Protect the download

[Use Salable](README.md) · Lesson 8 of 19 · About 20 minutes · Needs your Test Mode key and the app

## The situation

Pro exists, but the app still gives CSV exports to everyone. In this lesson the server asks Salable before every export. Nothing in the browser decides.

## Predict

Alex hasn't bought Pro yet. When the gate is switched on and Alex opens `/export.csv`, which status will the app return? Choose `200`, `403`, `404` or `503`.

## Read the code first

The whole gate is one function in `examples/reports-app/billing.mjs`:

```sh
grep -n -A 14 'async function canExport' examples/reports-app/billing.mjs
```

Look for these four points:

1. The **grantee** is the signed-in user's ID from the session, never a value from the request.
2. The **owner** is the same ID, because Pro is personal. Lesson 12 adds team owners.
3. `404` from Salable means "no rights here", so the result is `false`, not an error.
4. Anything unexpected (a timeout, a `5xx`, a strange shape) **throws**. The app turns that into `503`, "access could not be confirmed". It does not hand out the export because Salable was slow.

`app.mjs` does the rest. `false` gives `403 CSV export needs Pro`, and a throw gives `503`.

## Switch it on

In your practice pane:

```sh
sh scripts/lesson.sh 08 apply
```

This adds `gate` to the app's features and restarts it. The app reads your key from the practice pane's environment and the Pro plan ID from your lesson state. The key is never written to a file.

## Try it

1. Sign in as Alex and open the report. The page now offers Pro.
2. Open `/export.csv` directly. You get **403**, the answer to the prediction.
3. See the decision in the practice pane:

   ```sh
   sh scripts/app.sh logs 3
   ```

   It records `export user_… → refused (Salable check, owner self: 404)`: Salable has never seen Alex, and the app treated that as no.

4. Ask Salable the same question the app asked. Lesson 06 showed you how:

   ```sh
   sh scripts/api.sh get "/api/entitlements/check?granteeId=ALEX_ID&owner=ALEX_ID"
   ```

> **Ask Claude:** "/salable:access My app gates /export.csv on csv_export. Review examples/reports-app/billing.mjs canExport for anything that could let an unpaid user through or lock out a paying one. Don't change anything."

## Why fail closed?

If Salable can't be reached, you have two choices:

| Choice | Effect during an outage |
| --- | --- |
| Allow the export | Everyone gets the paid feature free, and you can't tell who |
| Refuse with `503` | Paying users see "try again in a moment" |

Reports refuses. Some products choose to allow a short grace period instead. That is a business decision. Make it deliberately, and write it down.

## Check

```sh
sh scripts/lesson.sh 08 check --live
```

The offline tests prove four cases with a stand-in for Salable: never seen, known without rights, granted, and Salable down. The live check confirms the app is connected and shows what Salable says about each of your users.

## What you learned

- The server decides on every request. It uses the session's user ID, never a value from the browser.
- `404` is a normal "no". A failure to answer is "can't confirm", which is `503`.
- A lesson's `apply` switches on one part of Salable at a time, so you can see what each part does.

**Next:** [Lesson 09 — Checkout as the signed-in user](09-checkout-as-yourself.md)
