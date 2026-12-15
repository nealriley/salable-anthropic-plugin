<!-- lesson quiz=yes -->
# Lesson 05 — Anatomy of an offer

[Use Salable](README.md) · Lesson 5 of 19 · About 20 minutes · Key optional

## The situation

In lesson 07 you'll create **Pro: £10 a month, which grants CSV export**. Before creating it, take one apart. [samples/pro-plan.json](samples/pro-plan.json) is exactly what Salable returns for such a plan, with every ID replaced by a readable placeholder:

```sh
sh scripts/api.sh get '/api/plans/PLAN_ID?expand=entitlements,lineItems'
```

## Do it

In the practice pane, walk down the tree with `jq`:

```sh
f=docs/labs/samples/pro-plan.json
jq '.data | {name, isActive, trialPeriodDays}' $f
jq '.data.entitlements.data[] | .name' $f
jq '.data.lineItems.data[] | {name, slug, priceType, billingScheme, minQuantity, maxQuantity}' $f
jq '.data.lineItems.data[].prices.data[] | {interval, intervalCount}' $f
jq '.data.lineItems.data[].prices.data[].currencyOptions.data[] | {currency, unitAmount, isDefault}' $f
```

Each nested list has the same `{type, data, hasMore}` shape as a top-level list. Check `hasMore` at every level before assuming you've seen everything.

## What each part decides

| Part | Decides | In Pro |
| --- | --- | --- |
| **Plan** | What can be bought | `Pro` |
| **Entitlement** (on the plan) | What buying it lets people do | `csv_export` |
| **Line item** | One component of the bill, and its type | `CSV export`, `flat_rate` |
| **Price** | How often it is charged | every 1 `month` |
| **Currency option** | How much, in which currency | `GBP 1000` |

Two things catch almost everyone:

- **Money is in minor units.** `1000` is pence, so £10.00. When you *create* a plan through the plugin you give `10`, and you read back `1000`. Lesson 07 makes you check this.
- **Paying and permission are separate.** The line item happens to be called "CSV export", but the right to export comes from the plan's **entitlement**. You could rename the line item or change its price, and nobody's access would change.

Line items come in five types. You'll use four in this track:

| Type | Charges | Lesson |
| --- | --- | --- |
| `flat_rate` | The same amount every period | 07 |
| `per_seat` | Price × quantity, for "a seat" you define | 12 |
| `metered` | For what was used, after the period | 13 |
| `token` | Grants prepaid credits that are then spent | 14 |
| one-off | Once, at purchase | 14, credit packs |

A plan can mix types, such as a flat fee plus metered overage. At checkout Salable picks the prices matching the requested interval and currency, so one plan can be sold monthly and yearly.

## Now yours

If your workspace already has a plan, compare it with the sample:

```sh
sh scripts/api.sh get '/api/plans?limit=10' | jq -r '.data[] | "\(.id)  \(.name)"'
sh scripts/api.sh get '/api/plans/PASTE_ID?expand=entitlements,lineItems' | jq '.data.entitlements.data[].name'
```

> **Ask Claude:** "/salable:catalogue Show my plans with their charges and entitlements. Flag anything incomplete. No changes."

## Check

```sh
sh scripts/lesson.sh 05 check
```

## What you learned

- Plan, then line item, then price, then currency option: the bill. Entitlements on the plan: the rights.
- Read amounts in minor units. £10 is `1000`.
- Every nested list can have more pages.

**Next:** [Lesson 06 — Who has access](06-who-has-access.md)
