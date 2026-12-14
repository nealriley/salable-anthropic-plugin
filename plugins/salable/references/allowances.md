# Model a token grant

Identify who owns the balance and who may spend it. Get the balance slug and a whole number of tokens per pack. Never infer an omitted pack size. A purchase quantity of two with tokenQuantity 500 grants 1,000 tokens to the specified balance, independently of any existing 37.

| Grant | Reset behaviour | Expiry decision |
| --- | --- | --- |
| Recurring replacement | reset | No separate expiry days |
| Recurring carry-over | accumulate | Confirm days or no explicit expiry |
| One-off top-up | null | Confirm days or no explicit expiry |

One-off packs use per-unit billing. Omit metering logic. Ask whether the developer permits overage and what should happen when a job fails. The right to use a feature and a positive balance are separate checks. A top-up alone may supply only credits.

For a purchased line, preserve token slug, quantity per pack, reset and expiry terms. Propose a replacement offer for changed terms. Cancelling a subscription can leave unused tokens, so review refund and access policy separately.

[Salable documentation](https://salable.app/docs/token-billing)
