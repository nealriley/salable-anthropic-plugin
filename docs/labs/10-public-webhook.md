<!-- lesson needs=key,app,billing check=tests/labs/billing.test.mjs live=scripts/labs/l10.live.mjs quiz=yes feature=webhooks -->
# Lesson 10 — Hear from Salable: a public webhook

[Use Salable](README.md) · Lesson 10 of 19 · About 40 minutes · Opens a public port, briefly, with your consent

## The situation

So far your app only learns something by asking. Salable can also *tell* you when something happens: a subscription starts, is updated, or is cancelled. It does this by sending a signed `POST` to an address you give it.

By the end of this lesson you will have:

1. a receiver running on port 4319
2. a public address that Salable can reach
3. a webhook destination in Salable pointing at it
4. a ping, a real event and a duplicate, all seen arriving
5. a failure that Salable retries
6. the port made private again

## Predict

Someone finds your public address and sends `POST /webhooks/salable` with a body that *looks* exactly like Salable's. What should your receiver answer?

## 1. Start the receiver

```sh
sh scripts/lesson.sh 10 apply
```

The app now also listens on port 4319. Read what it accepts:

```sh
grep -n 'reply(' examples/reports-app/webhooks.mjs
```

It accepts only `POST /webhooks/salable`, up to 64 KB. It answers `401` unless the signature is valid and the timestamp is less than five minutes old. Every other path gets `404`. The app's own port, 4318, stays private.

## 2. Open the port, on purpose

Codespaces keeps every port private by default: only you, signed in to GitHub, can reach it. Salable isn't signed in as you, so port 4319 has to be public.

```sh
sh scripts/port.sh public 4319
```

It explains what this means and asks you first. Then try it as a stranger would, with no signature:

```sh
curl -s -X POST -d '{"type":"subscription.created"}' "$(sh scripts/port.sh url 4319)/webhooks/salable"
```

You get `503 no signing secret yet`. The receiver won't accept anything until it can check signatures. You will soon see that same request get `401`, which answers the prediction: **refuse it**. Looking right is not enough. Only the signature proves the request came from Salable.

## 3. Create the destination in Salable

In the Salable dashboard, still in **Test Mode**, open **Webhooks** and add a destination:

- **URL:** the address `port.sh` printed, ending in `/webhooks/salable`
- **Events:** subscription created, updated and cancelled

Salable shows a **signing secret** that starts `whsec_`. Copy it, then in the practice pane:

```sh
sh scripts/webhook-secret.sh
```

Paste it at the hidden prompt. Never paste it into the chat. It is saved in a file only you can read, outside the repository. The receiver reads it on the next request, so there's no need to restart.

Send the stranger's request again. It now gets `401`.

## 4. Watch real deliveries

After each step, read the end of the receiver's log in the practice pane:

```sh
sh scripts/app.sh logs 5
```

You can drive Salable from the same pane with `scripts/labs/webhook.mjs`. It never shows the secret.

1. **Ping.** Use the dashboard's ping button, or:

   ```sh
   node scripts/labs/webhook.mjs ping
   ```

   A line appears in the log:

   `200 accepted ping (ID from x-salable-event-id header; headers: x-salable-event-id, x-salable-signature, x-salable-signature-alg, x-salable-timestamp; body fields: id, data, type)`

   That line is your first look at Salable's real request.

2. **A real event.** Create a subscription: buy Pro as someone new, or use `test-subscription.mjs` from lesson 09. A `subscription.created` line follows. It can take up to a minute.

3. **A duplicate.** Deliver the latest event again:

   ```sh
   node scripts/labs/webhook.mjs resend
   ```

   If Salable answers `500`, the first delivery is still in progress. Wait a minute and try again. The log shows `200 duplicate … already handled, nothing done`. Salable may deliver any event more than once. Your receiver remembers each event ID and acts only the first time.

## What a real event looks like

This is what we received in our rehearsal (IDs shortened):

```json
{
  "id": "evt_…",
  "type": "subscription.created",
  "data": {
    "livemode": false,
    "subscription": { "id": "sub_…", "status": "active", "ownerId": "owner_…", "isSalableOnly": true, "cancelAtPeriodEnd": false }
  }
}
```

The owner is Salable's **internal** ID, `owner_…`, not the `user_…` ID your app sent. To find out which of your users it means, the receiver calls `GET /api/owners/{id}` and reads `value`. It does this *after* answering, because Salable waits at most 15 seconds for a reply.

Notice too that event *types* are written with dots (`subscription.created`). The API's list of events you can subscribe to uses underscores (`subscription_created`).

## 5. Let a delivery fail

Stop the app, then cancel the test subscription from lesson 11's billing page, or ask Claude to do it in Test Mode:

```sh
sh scripts/app.sh stop
```

Salable tries to deliver `subscription.cancelled`, gets no answer, and schedules a retry. Watch the attempts:

```sh
node scripts/labs/webhook.mjs attempts
```

Start the app again with `sh scripts/app.sh start`. **Codespaces makes the port private again when the server restarts**, and `app.sh` warns you. Make it public again, and the next retry arrives. In our rehearsal the retries came after about 2 minutes, then 4.

## 6. Close the port

```sh
sh scripts/port.sh private 4319
```

Deliveries now fail until you open it again. That's fine for a lesson. A real app has a permanent public address.

> **Ask Claude:** "/salable:webhooks Review examples/reports-app/webhooks.mjs. Does it verify signatures correctly, refuse replays, handle duplicates, and answer within 15 seconds? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 10 check --live
```

It confirms that the receiver is running and has a secret, that it accepted at least one event and matched one to your users, and that port 4319 is private again.

## What you learned

- Only the signature proves a request came from Salable. Check it, and the timestamp, before anything else.
- Remember event IDs. Deliveries can repeat, and a repeat must do nothing.
- Answer fast, and do slow work afterwards.
- Events name the owner by Salable's ID. Look it up to find your user.
- Public ports are a decision. Open them for a purpose, and close them afterwards.

**Next:** [Lesson 11 — The billing page](11-billing-page.md)
