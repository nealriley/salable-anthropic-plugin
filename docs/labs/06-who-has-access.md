<!-- lesson needs=key live=scripts/labs/l06.live.mjs quiz=yes -->
# Lesson 06 — Who has access

[Use Salable](README.md) · Lesson 6 of 19 · About 20 minutes · Needs your Test Mode key

## The situation

Your server will soon ask Salable one question on every export: *may this person do this?* That is `GET /api/entitlements/check`. Before relying on it, learn every kind of answer it gives, including the ones the spec only calls "Not found".

## Predict

Alex signed up in lesson 01 but hasn't bought anything. Write down what checking Alex's ID will return: `200` with an empty list, `404`, or an error?

## Do it

1. Find Alex's ID:

   ```sh
   sh scripts/app.sh users
   ```

2. Check Alex. Replace `ALEX_ID` with the `user_…` value:

   ```sh
   sh scripts/api.sh get '/api/entitlements/check?granteeId=ALEX_ID&owner=ALEX_ID'
   ```

3. Check someone Salable has never heard of. A fresh identity is the cleanest way to prove a case:

   ```sh
   sh scripts/api.sh get "/api/entitlements/check?granteeId=user_$(openssl rand -hex 4)"
   ```

## What the answers mean

We tested each of these against the live API:

| Situation | Answer | Your app should |
| --- | --- | --- |
| Salable has never seen this ID | `404 {"title":"Not found"}` | Refuse the export: no access |
| Known, but has no active rights (such as a team member with no subscription) | `200`, `"entitlements": []` | Refuse the export |
| Has Pro | `200`, an entry with `"value": "csv_export"` | Allow it |
| Has Pro, but you pass a **different owner** | `404` | Refuse it in that workspace |
| No `owner` passed | `200` with rights from **every** owner | Use only for personal plans |
| Timeout, `5xx`, an unexpected shape | — | Refuse with "access could not be confirmed" (`503`), and log it |

So `404` is a normal "no", not an outage. Turning it into an error page would tell paying customers that Salable is down.

**Owner** narrows the question. Imagine Sam works for two companies. Each company's subscription is a different owner, and Sam may export in one and not the other. Passing the owner asks about one company only.

**Grantee** is whoever receives the rights. For Alex's personal plan, the owner and the grantee are both Alex's ID.

## Read the code you will use

`examples/reports/salable.mjs` already handles every row above. Read `canExport`:

```sh
sed -n '9,20p' examples/reports/salable.mjs
```

It treats 404 as `false`, throws on any other failure (which becomes a `503` in the app), and only allows `csv_export` with a valid expiry. Lesson 08 connects this to your app.

> **Ask Claude:** "/salable:access Alex and Sam are both signed in. Alex has a personal Pro plan. Explain what the check returns for each, with and without the owner parameter. Don't change anything."

## Check

```sh
sh scripts/lesson.sh 06 check --live
```

The live check repeats the "never seen" case with a fresh ID, so you'll notice if the API's behaviour ever changes.

## What you learned

- `404` means "no such grantee here". Treat it as no access, not as an error.
- `owner` narrows the check to one customer. Without it, the check covers everything the grantee has.
- Fail closed. "Couldn't confirm" (`503`) is different from "you haven't paid" (`403`).

**Next:** [Lesson 07 — Design and create Pro](07-design-and-create-pro.md)
