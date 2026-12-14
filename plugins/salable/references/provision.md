# Apply one reviewed Test Mode offer

This path is for a disposable Test Mode fixture only. Before any mutation, verify the application has trusted authentication, confirm the intended test organisation independently of the key name, read the existing catalogue, and require explicit approval for the exact resources and Stripe effects. A connection alone proves none of these. Keep Claude Code’s normal permissions. Declines and changed proposals stop the workflow.

For the tutorial, require no conflicting product, plan or entitlement. Stop on a collision and compare for reuse. Verify the payment integration with the operator before saving. An account ID does not prove checkout onboarding is complete.

1. Resolve `products_create` and `entitlements_create` on the plugin server. Read the current schemas. Create only the approved missing resources. Capture the returned IDs privately, check the response status and keep track of what succeeded.
2. Use `plans_save` for a complete plan with charges. It can synchronise Stripe. Do not call `plans_create` first. For an individual £10 monthly plan use this example only after replacing both placeholders with returned IDs and comparing with the approved terms.

```json
{
  "productId": "<product ID>",
  "name": "Pro",
  "entitlements": ["<csv_export ID>"],
  "isActive": true,
  "isPerpetual": false,
  "tierTag": null,
  "trialPeriodDays": null,
  "lineItems": [{
    "name": "CSV export",
    "slug": "csv_export",
    "priceType": "flat_rate",
    "billingScheme": "per_unit",
    "intervalType": "recurring",
    "minQuantity": 1,
    "maxQuantity": 1,
    "tiersMode": null,
    "prices": [{
      "defaultCurrency": "GBP",
      "interval": "month",
      "intervalCount": 1,
      "currencyOptions": [{"currency": "GBP", "unitAmount": 10}]
    }]
  }]
}
```

3. Use `plans_get` with the result ID and expansions for entitlements, lineItems and tierTag. Independently verify the same product, Pro, csv_export ID and key, one recurring charge at GBP 10 monthly, no trial and one beneficiary. Save accepts major units. A GBP response in minor units should show 1000. Verify response units before comparing. Check nested pagination, counts and flags. Stop on any uncertainty or mismatch.
4. If interrupted, reconcile each object before a retry. Do not retry a timed-out save blindly. Report the precise boundary reached. Never clean up, promote to live, change an existing subscription or initiate checkout as a side effect.
