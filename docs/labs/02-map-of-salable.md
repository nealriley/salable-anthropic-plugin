<!-- lesson quiz=yes -->
# Lesson 02 — The map of Salable

[Use Salable](README.md) · Lesson 2 of 19 · About 15 minutes · No Salable key needed

## The situation

Before calling anything, it helps to know what Salable keeps and which tool reaches each part. Most confusion later comes from using the right idea in the wrong place: asking a webhook about prices, or asking Claude to make a decision your server should make.

## Three parts

**1. The catalogue: what you sell.** You set this up once and change it rarely.

```
Product      "Reports"
└─ Plan      "Pro"                    ← what people buy
   ├─ Entitlement  csv_export         ← what buying it lets them do
   └─ Line item    "CSV export"       ← what they pay
      └─ Price     monthly
         └─ Currency option  GBP 1000 (pence)
```

**2. Customers: who bought and who uses it.**

| Term | Means | In Reports |
| --- | --- | --- |
| **Owner** | Whoever the subscription belongs to and who pays | Alex's ID, or later a team's ID |
| **Grantee** | Someone who receives the entitlements | Alex's ID. Later, each team member |
| **Group** | The grantees who share a per-seat subscription | Lesson 12 |
| **Subscription** | An owner's purchase of a plan, which renews | Created by checkout |

For a personal plan, the owner and the grantee are the same ID. They come apart when you sell to teams.

**3. The runtime: what happens while people use your app.** Checkout and carts. The **entitlement check** ("may this person export?"). Usage records, credits, receipts. **Events**, delivered to you as **webhooks**.

## Three ways in

| You want to… | Use | Why |
| --- | --- | --- |
| Design, read or change the catalogue | **Claude with the plugin**, such as `/salable:catalogue` (MCP tools) | It covers 30 of the 37 catalogue operations and shows proposals before writing |
| Make your app work: checkout, checks, usage, credits | **The REST API**, from your server with the secret key | Your deployed app doesn't run Claude. In this plugin, MCP covers 4 of the 55 run-time operations |
| Explore the API by hand | **`curl`**, through `sh scripts/api.sh` | See exactly what your server will see |
| Create webhook destinations, copy secrets, watch deliveries, manage keys | **The Salable dashboard** | Built for people, and shows secrets once |

You'll use all four. Lesson 03 starts with the REST API's own description, the **OpenAPI spec**.

> **Ask Claude:** "Explain the difference between an owner and a grantee using Reports as the example. Don't change anything."

## Check

```sh
sh scripts/lesson.sh 02 check
```

Four questions. Each one names a job, and you pick the tool for it.

## What you learned

- The catalogue describes the offer, customers are who bought it and who uses it, and the runtime is what happens next.
- The owner pays. Grantees receive access. For one person, both are the same ID.
- Claude and the plugin manage the catalogue. Your app uses REST. People use the dashboard.

**Next:** [Lesson 03 — Read the spec from a terminal](03-read-the-spec.md)
