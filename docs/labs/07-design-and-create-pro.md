<!-- lesson needs=key live=scripts/labs/l07.live.mjs quiz=yes -->
# Lesson 07 — Design and create Pro

[Use Salable](README.md) · Lesson 7 of 19 · About 30 minutes · Needs your Test Mode key · Writes to Test Mode

## The situation

Your manager has asked for this: *"Everyone who signs in can read the monthly report. Charge £10 a month for CSV downloads."* Lessons 03–06 showed you how to read an offer. Now you build one: a product called **Reports** with one plan, **Pro**.

This is the first lesson that changes your Salable workspace. It changes Test Mode only, and Claude shows you each change before making it.

## Predict

Your workspace may already have an entitlement called `csv_export` from another product. Will creating Pro with a new `csv_export` entitlement:

1. Create a second `csv_export`, one for each product?
2. Fail?
3. Reuse the existing one?

Write your answer down.

## Design first, then build

The design is the decision, and Claude helps you make it. Start with the pricing Skill. It asks questions and never writes:

> **Ask Claude:** "/salable:pricing Everyone who signs in can read the monthly report. I want £10 a month, in GBP, for CSV downloads. Each person pays for themselves. No trial."

A good design names:

| Decision | Pro |
| --- | --- |
| Who pays | The signed-in person (owner = their `user_…` ID) |
| Who gets the right | The same person (grantee = owner) |
| What it grants | the `csv_export` entitlement |
| How it charges | one **flat-rate** line item, quantity 1 |
| Price | £10 a month, GBP |
| Trial | none |

Then hand the agreed design to the catalogue Skill:

> **Ask Claude:** "/salable:catalogue Create the Reports product with the Pro plan we just designed, in Test Mode. Show me the exact changes first."

Claude reads your current catalogue before proposing anything. Read the proposal carefully, then approve it.

## What surprises people

**Names are shared across the whole workspace.** In Salable an entitlement name, such as `csv_export`, is unique across all your products. The same is true of a line item slug, such as `pro_monthly`. When you try to create one that exists, you get:

- `Entitlement name already exists`
- `The provided line item slugs are in use`

So the answer to the prediction is **2 if you ask for a new one, 3 if you reuse it**. Reusing is right when the meaning is the same: an entitlement is a *right*, not a product. If two products both grant `csv_export`, buying either one lets your app's export through. That is often what you want, such as a "Reports" product and a "Reports bundle". Choose a new name when the meaning differs, such as `csv_export_team`.

**Pounds in, pence out.** When Claude saves the price, it sends `10`. When you read the plan back, you see `"unitAmount": 1000`, the amount in pence. Lesson 05 showed why. If a plan reads back `10`, it costs 10p.

## Save the plan's ID

Your app needs to know which plan to sell. When Claude has created Pro, save its ID in your lesson state. The ID is not a secret.

```sh
node scripts/labs/state.mjs set pro_plan_id plan_…
```

Replace `plan_…` with the ID Claude reports. Later lessons read it from there.

## Check it yourself

Read the plan back with curl, as you did in lesson 05:

```sh
sh scripts/api.sh get "/api/plans/$(node scripts/labs/state.mjs get pro_plan_id)?expand=entitlements,lineItems" | jq '{name, entitlements: [.data.entitlements.data[].name], items: [.data.lineItems.data[] | {slug, priceType, maxQuantity}]}'
```

## Check

```sh
sh scripts/lesson.sh 07 check --live
```

It confirms that Pro is active, grants `csv_export`, has no trial, and charges exactly £10.00 a month in a single flat-rate line item.

## What you learned

- Design with `/salable:pricing`, then build with `/salable:catalogue`. You approve every write.
- Entitlement names and line item slugs are unique across your workspace. List them first, and reuse a name when the meaning is the same.
- Two products that grant the same entitlement both unlock the same feature.
- Saving takes pounds (`10`). Reading shows pence (`1000`).

**Next:** [Lesson 08 — Protect the download](08-protect-the-download.md)
