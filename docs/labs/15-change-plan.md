<!-- lesson needs=key,app,billing,state:team_plan_id check=tests/labs/growth.test.mjs live=scripts/labs/l15.live.mjs quiz=yes feature=upgrade -->
# Lesson 15 — Change plan

[Use Salable](README.md) · Lesson 15 of 19 · About 30 minutes · Writes to Test Mode

## The situation

Alex has Pro, and now wants colleagues on board. Alex could cancel Pro and buy Team, but that means two subscriptions, a gap in access and a confusing invoice. Instead, Alex **switches** the existing subscription from Pro to Team.

## Predict

After the switch, who is the **owner** of the subscription? Write it down before you try it: Alex's `user_…` ID, a new `team_…` ID, or nobody until Alex creates a team?

## How a switch works

```text
PUT /api/subscriptions/{id}/items
{ "items": [{ "action": "replace", "planId": PRO, "newPlanId": TEAM,
              "metadata": { "team_seats": { "quantity": 3 } } }],
  "proration": "create_prorations" }
```

We rehearsed this live. Salable's reference says a replace keeps "the existing grantee group", and that is what we saw:

| After the switch | What happened |
| --- | --- |
| Owner | **Unchanged.** It is still Alex's `user_…` ID. |
| Group | Unchanged. Alex already holds seat 1 of 3. |
| Rights | They swap at once: `ai_summary` goes, `team_reports` arrives. `csv_export` stays. |
| Credits | Unspent credits stay on the owner, no longer tied to a plan. |
| Usage | Pro's meter goes. Usage sent to it still gets `204`, and is never counted (lesson 13). |
| Billing period | Unchanged. |

So the answer to the prediction is **Alex's own ID**. A "team" that started as a personal plan is owned by a person. That works, and Reports handles it: it creates a team record whose ID *is* Alex's ID. But it shows a decision worth making early. **If customers might grow into teams, make the owner a workspace from day one**, and give each personal account its own workspace ID.

## Proration

`proration` decides what Stripe charges for the rest of the current period:

| Value | Effect |
| --- | --- |
| `create_prorations` | Credit unused Pro time and charge for Team on the next invoice |
| `always_invoice` | Invoice the difference now |
| `none` | No adjustment until the next renewal |

It's required for paid subscriptions, and not used for Salable-only ones, so the app leaves it out for those.

## Switch it on

```sh
sh scripts/lesson.sh 15 apply
```

## Try it

1. As a Pro user, open **Billing**, choose 3 seats and select **Switch**.
2. The home page now says *Your seat in Alex's team includes the export*. There's no AI summary button any more.
3. Open **Teams**: *1 of 3 seats used*. Add a colleague.
4. Read the subscription:

   ```sh
   sh scripts/api.sh get "/api/subscriptions?owner=ALEX_ID&expand=subscriptionPlans" | jq '.data[0].subscriptionPlans.data[] | {planId, seats, groupId}'
   ```

> **Ask Claude:** "/salable:subscriptions Alex wants to move from Pro to Team mid-month and be charged fairly. Which proration should we use, and what will Alex see on the next invoice? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 15 check --live
```

It confirms that someone moved to Team on the same subscription, kept the export and lost `ai_summary`.

## What you learned

- Replace a plan in place. Don't cancel and buy again.
- A replace keeps the owner and the group, and swaps the rights at once.
- Choose proration deliberately for paid subscriptions.
- Owners are hard to change later. Make them workspaces if teams are likely.

**Next:** Lesson 16 — When something goes wrong, coming in the next update.
