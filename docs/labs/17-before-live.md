<!-- lesson quiz=yes -->
# Lesson 17 — Before you go live

[Use Salable](README.md) · Lesson 17 of 19 · About 20 minutes · Reading only: this course never touches Live Mode

## The situation

Reports works in Test Mode. Going live means real cards, real money and real customers. This lesson is a checklist to read and discuss. **We don't do any of it here.** The course, its tools and Claude's permissions in it are limited to Test Mode on purpose.

## Predict

Which of these carry over from Test Mode to Live Mode automatically: your products, your subscribers, your webhook destination, your API key?

## Test Mode and Live Mode are separate

None of them carry over. Each mode has its own:

| Thing | In Live Mode |
| --- | --- |
| API key | A different key, starting `sk_live_`. Keep it in your production secret store, never in a terminal history or a chat. |
| Products and plans | Copied deliberately from Test Mode. Plan and entitlement **IDs change**, so read them from configuration, as Reports reads `pro_plan_id`. |
| Subscribers | Start at zero. Test Mode subscriptions never move. |
| Webhook destination | Created again, with its own URL and a **new signing secret** |
| Stripe | Your Stripe account must be fully onboarded for live payments |

## The checklist

**Identity**

- [ ] The owner and grantee come from your server's session, never from a form (lessons 08 and 09).
- [ ] The owner is a workspace or team ID if customers might grow into teams (lesson 15).

**Access**

- [ ] Every protected route checks on the server, and fails closed with `503` when Salable can't answer (lesson 08).
- [ ] The check passes an owner whenever the right comes from a team (lesson 12).

**Money**

- [ ] Checkout refuses a second purchase while one is pending, and checks for an existing subscription first (lesson 09).
- [ ] Usage and credit spends carry an `Idempotency-Key` from a stored job ID (lessons 13 and 14).
- [ ] Usage is sent only when the payer's plan has the meter (lesson 13).
- [ ] Credits are checked before they're spent, unless you want overages (lesson 14).
- [ ] Plan changes choose a proration (lesson 15).

**Events**

- [ ] The webhook endpoint is permanent, HTTPS, verifies signatures and timestamps, and ignores duplicates (lesson 10).
- [ ] Someone watches failed delivery attempts (`/api/event-attempts`).

**Operations**

- [ ] Logs never contain keys, signing secrets or checkout links.
- [ ] You can answer "I paid but can't use it" with read-only calls (lesson 16).
- [ ] You know the rate limit: 100 requests per window, reported in `x-ratelimit-*` headers.

## Copying the catalogue

Salable can copy a Test Mode product to Live Mode. The plugin's hosted tools include that operation, but **this course never uses it**, and the plugin's Skills treat it as out of scope for the same reason. When you're ready, review the product in Test Mode with `/salable:catalogue`, then make the copy yourself, deliberately, outside a lesson, and read the Live Mode result before you take a payment.

> **Ask Claude:** "/salable:catalogue Review the Reports product as if it were about to go live. What would you want confirmed first? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 17 check
```

This lesson has a quiz only.

## What you learned

- Nothing moves between modes by itself. Keys, IDs, subscribers and webhook secrets are all separate.
- Read plan IDs from configuration, so moving to Live is a configuration change.
- Each item on the checklist goes back to a lesson where you saw what happens if you skip it.

**Next:** [Lesson 18 — Salable's own examples](18-salable-examples.md)
