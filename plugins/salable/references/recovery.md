# Recover without duplicating charges

Treat each remote write as a separate effect. Maintain a short ledger of action, expected result and status (verified, unknown, failed or untouched). Redact identifiers in public output.

Example: the product and entitlement succeeded. Plan save timed out. Report that the two dependencies exist and plan status is unknown. Re-read by product and exact terms. An equivalent plan means verify it, never create it again. Multiple matches need a selection. No visible match after uncertain completion still calls for reconciliation before retry. If a retry is appropriate, request approval for just the remaining actions.

A server rejection, transport timeout, insufficient permission and validation failure have different remedies. Never replay a write while correcting a draft. Respect revoked permissions and any user stop. An access conflict needs a new snapshot and review.

Archiving, deleting, copying to live, cancelling and synchronising prices are separate decisions with their own consequences. Keep these advisory. A group has no archive operation. Do not reinterpret archiving as permanent deletion or remove shared dependencies as compensation.
