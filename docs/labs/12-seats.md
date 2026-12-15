<!-- lesson needs=key,app,billing,state:team_plan_id check=tests/labs/growth.test.mjs live=scripts/labs/l12.live.mjs quiz=yes feature=seats -->
# Lesson 12 — Seats: a seat is whatever you choose

[Use Salable](README.md) · Lesson 12 of 19 · About 40 minutes · Writes to Test Mode

## The situation

Alex's colleagues want the export too. Alex's personal Pro can't help them, because Pro grants rights to Alex alone. You need a second offer: **Team**, priced per seat. A company buys a number of seats, and its admin decides who fills them.

## Predict

A team buys 2 seats. Alex (the admin) adds Sam, then adds themselves, then tries to add Casey. What happens to Casey? Does Salable refuse, or does your app have to count?

## Two new words

| Word | For Team |
| --- | --- |
| **Owner** | The team, with an ID the app creates: `team_…`. The team pays. |
| **Group** | Salable creates one for each per-seat subscription. Each member of the group holds a seat. |

A member of the group is a **grantee**, and a grantee can be anything you can give an ID to. Salable's own API reference puts it like this: grantees "can represent users, teams, projects, boards, workspaces, or any other entity". So **a seat is whatever you choose**:

| You sell | Each seat holds | Your app checks |
| --- | --- | --- |
| Per person | `user_…` | the signed-in user |
| Per report | `report_…` | the report being exported |
| Per device | `device_…` | the kiosk making the request |
| Per project | `project_…` | the project the user is working in |

Reports sells per person. In our rehearsal we also added `report_quarterly_sales` and `device_kiosk_3` to a team's group. Both received the team's rights straight away. Choosing the seat is a product decision, not a technical one.

## Design and create Team

> **Ask Claude:** "/salable:pricing I want a Team plan for Reports: £8 per seat per month, 1 to 10 seats, granting csv_export and a new team_reports right. Each team buys seats and its admin fills them."

Then build it with `/salable:catalogue`, as in lesson 07. Remember that names are shared across your workspace, so reuse `csv_export`. Save the plan ID and the seat line item's slug:

```sh
node scripts/labs/state.mjs set team_plan_id plan_…
node scripts/labs/state.mjs set seat_slug team_seats
```

## Switch it on

```sh
sh scripts/lesson.sh 12 apply
```

## Try it

1. As Alex, open **Teams**, create "Finance", then buy Team with **2** seats. Pay with the test card, or create a Salable-only subscription with no grantee, so Salable creates an empty group:

   ```sh
   node scripts/labs/test-subscription.mjs --plan "$(node scripts/labs/state.mjs get team_plan_id)" --owner TEAM_ID --quantity team_seats=2
   ```

   `TEAM_ID` is the `team_…` value shown under the team's name.
2. Add Sam by email. Sign in as Sam: the export works, through the team.
3. Alex can't export yet. **Paying for a team doesn't give the admin a seat.** Add Alex too.
4. Try to add Casey. Salable refuses: *This group has reached its maximum number of grantees (2) allowed by its plans.* The app shows that message. It doesn't count seats itself, so it can't get out of step with Salable. That answers the prediction.
5. **Replace** Sam with Casey. Casey can now export, and Sam can't. The count stays at 2.
6. Try to reduce the team to 1 seat. Salable refuses while 2 people hold seats. Increase it to 3 instead.

## Read the code

```sh
grep -n -A 6 'async function changeMembers' examples/reports-app/seats.mjs
grep -n -B 2 -A 12 "'/api/checkout'" examples/reports-app/seats.mjs
```

Look for these:

- Only the team's admin can buy or change seats. Anyone else gets `404`, and Salable is never asked.
- People are found by email among the app's own accounts, then sent to Salable by their `user_…` ID.
- The checkout has **no grantee**. Salable creates an empty group, and seats go in `metadata` under the line item's slug.

The export gate didn't change. It already checks every owner the user belongs to: themselves, then each of their teams.

> **Ask Claude:** "/salable:access Sam is in two teams, Finance and Sales. Only Finance has Team. Which owner should the app pass when Sam exports a Sales report? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 12 check --live
```

## What you learned

- A per-seat plan's owner is the team. The group holds the seats, and each grantee in it is a seat.
- A seat can be a person, a report, a device or a project. Choose what you sell.
- Let Salable enforce the limit, and show its answer.
- Seats can't drop below the number of people holding them.

**Next:** [Lesson 13 — Usage: charge for what's used](13-usage.md)
