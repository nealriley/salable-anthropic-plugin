# Change one field without changing the offer

Review the authorised Test Mode target and full current state first. Re-read it before applying. Stop if the current state differs from the proposal’s original baseline. A client-side comparison still leaves a race window.

Example request: “Change Pro monthly from £49 to £59.” Then “Make the trial 21 days.” Show both differences relative to the original. Preserve the annual price, currencies, grants, tier tag and other flags. Clarify whether this is for new sales only. Updating current subscription prices is a separate financial decision.

- Include only the intended plan in each save. Preserve its productId, plan ID and existing nested line item, price, currency and tier IDs under their original parents. Omit IDs only on deliberately new children. Reject duplicate, unknown or reparented IDs.
- Build the save input field by field against the advertised schema. Expanded reads are not save payloads. Convert stored minor amounts back to documented input units. Check the whole entitlement ID list, tier tag name, trial days, active and perpetual flags. Missing values can remove links or reset settings.
- Compare complete currency and tier arrays, including the final open-ended tier. Preserve purchased token settings. If availability of archived or additional children cannot be established, issue a proposed diff only.
- Require approval of the exact cumulative diff, including Stripe effects. After an approved Test Mode save, compare a fresh full read with both the intended changes and every protected field. Never silently sync existing subscribers or reuse a previous approval.
