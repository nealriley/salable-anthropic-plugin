<!-- lesson needs=key,app,billing,state:pro_plan_id live=scripts/labs/l16.live.mjs quiz=yes -->
# Lesson 16 — Diagnose a missing export

[Use Salable](README.md) · Lesson 16 of 19 · About 30 minutes · Writes to Test Mode

## The situation

A support ticket arrives: *"I paid for Pro, but the export still says I need Pro."* You'll get this ticket. The cause is almost never Salable being down. It's usually a mismatch between what your app asks and what Salable recorded.

## Predict

List what you would check, in order, before you read on.

## Plant the case

1. Sign up in the app as **Dana**.
2. In the practice pane, give Dana a paid Pro subscription with one deliberate mistake:

   ```sh
   node scripts/labs/l16-scenario.mjs setup dana@example.test
   ```

3. Sign in as Dana and try the export: **403**.

Don't read the scenario script yet. Diagnose the case the way you would a real one.

## Diagnose: follow the records

Work from the app's question back towards the payment. Stop at the **first record that disagrees** with what you expected. That's the cause, and everything after it is a symptom.

| # | Ask | Command |
| --- | --- | --- |
| 1 | Who is Dana to the app? | `sh scripts/app.sh users` |
| 2 | What does the app ask Salable? | `sh scripts/app.sh logs 3` |
| 3 | What does Salable answer? | `sh scripts/api.sh get "/api/entitlements/check?granteeId=DANA_ID&owner=DANA_ID"` |
| 4 | Did Dana pay? | `sh scripts/api.sh get "/api/subscriptions?owner=DANA_ID&expand=subscriptionPlans"` |
| 5 | Who holds the seat? | `sh scripts/api.sh get "/api/groups/GROUP_ID?expand=memberships"` |
| 6 | Who is that grantee? | `sh scripts/api.sh get "/api/grantees/GRANTEE_ID"` |

What we found in rehearsal:

- **Step 3** answers `404`.
- **Step 4** shows an active subscription. Dana paid, and the owner is right.
- **Step 5** shows one membership in the group.
- **Step 6** shows that grantee's `granteeId` is `"Dana"`, the display name, not `user_…`.

That's the first disagreement. The checkout sent the user's **name** as the grantee. Names aren't unique, they change, and they aren't what the app checks.

Salable stops one version of this mistake itself: it refuses an email address as a grantee with "Provided value cannot be an email address". It can't know that "Dana" isn't an ID.

If the record had disagreed earlier, the table tells you where to look:

| First disagreement | Likely cause |
| --- | --- |
| Step 3 is `200` with `csv_export` | The app checks a different owner, or a different entitlement name |
| Step 4 shows no subscription | The checkout wasn't completed, or the owner was sent differently. Check events (`/api/events`) |
| Step 4 shows `canceled` | Cancelled or expired. See lesson 11 |
| Step 5 is missing Dana | A team seat was never assigned. See lesson 12 |

## Repair

Replace the wrong grantee with the right one, keeping the subscription:

```sh
node scripts/labs/l16-scenario.mjs fix
```

It shows the exact group change and asks first. Then Dana's export works. A real fix also corrects the checkout code, so the mistake can't happen again.

> **Ask Claude:** "/salable:access Dana paid for Pro but gets 403 on export. Walk me through diagnosing it with read-only calls, one at a time. Don't change anything."

## Check

```sh
sh scripts/lesson.sh 16 check --live
```

## What you learned

- Follow the records from the app's question back to the payment, and stop at the first disagreement.
- `404` on the check, alongside an active subscription, means an identity mismatch.
- Send the app's stable user ID as the grantee. Never a name, and never an email.

**Next:** [Lesson 17 — Before you go live](17-before-live.md)
