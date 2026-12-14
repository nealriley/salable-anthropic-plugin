# Follow the missing export

Ask for the expected action and environment. Keep customer information out of the transcript. Report only the first verified difference, what remains unknown and how to check it.

| Question | Inspect | If inconsistent |
| --- | --- | --- |
| Did checkout complete? | Intended mode, cart, subscription and payment status | Return URLs are insufficient. Check asynchronous processing. |
| What did the buyer receive? | Subscription plan ID, active period, entitlement or receipt item | A top-up can add tokens without granting export. |
| Who owns the payment? | Owner on the subscription versus app's tenant | Resolve the mapping before adjusting access. |
| Who is the beneficiary? | External grantee ID and complete group memberships | Distinguish missing assignment from exhausted capacity. |
| What does the service grant now? | Server-side owner-scoped entitlement check, including type | An API failure is unknown. Do not claim the subscription lapsed. |
| Does the app agree? | Cache key, revocation delay, protected route and latest processed event | Verify signed delivery, duplicate handling and fresh state. |
| Is consumption blocked? | Remaining balance, token policy or local limit | A grant and a spend are different decisions. |

For a disputed bill compare the original subscription price with the current catalogue, attached quantities, adjustment timing, usage period, tax and invoice. Never infer the charged total from the latest list price. Suggest a separate reviewed correction only after diagnosis. Do not replay, refund, grant or run checkout during investigation.
