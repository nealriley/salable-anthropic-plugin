# A decision the developer can review

If asked only for advice, never require a live connection. For actual provisioning, first verify an authenticated app, a server-side identity mapping and the target Test Mode workspace. If any is missing, stop. A signed-in Claude session tells you nothing about an app user.

Give the developer the following short review in their own language.

| Review item | What to show |
| --- | --- |
| Target | Test Mode and workspace evidence, existing product and plan IDs or explicitly new |
| Commercial terms | Payer, grantee, unit, currency, amount, cadence, trial, limits and first invoice |
| Rights | Benefit key and value, who is denied, protected server action |
| Proposed changes | Existing → proposed rows, new objects, reused dependencies and explicit removals |
| Effects | Stripe synchronisation, effects on current subscribers, app edits and separate checkout scope |
| Evidence | Completeness of the read, unknowns and how each change will be checked |

State that nothing has been applied. Ask for approval of this exact proposal. Stop. Answering a question, picking a resource or approving unrelated changes is insufficient. If the user revises the draft, present the cumulative diff from the original baseline and ask again. If they decline, stop without applying any part of it.

If asked to change a live organisation, delete, archive, migrate existing subscribers or copy to live, keep this walkthrough advisory. Never use one of those actions for automatic cleanup. Do not approve tools on the user's behalf.
