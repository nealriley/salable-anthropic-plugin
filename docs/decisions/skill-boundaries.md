# Why these eight Skills?

We began with a decision about payment. A support ticket then exposed an independent decision about access. We kept splitting when a developer could ask a useful question without needing the rest of the workflow.

| Responsibility | Choice | Trade-off |
| --- | --- | --- |
| Interaction | Shared guide for selection, review and stopping | No extra Skill routing for a clarification. Critical stops also appear in the relevant entry point because guide reads can fail. |
| Pricing and catalogue | Offline modelling and connected operations have distinct descriptions | One more entry to discover, but pricing advice works before account setup. |
| Access | One place for identities, capacity and grant diagnosis | Seat pricing still needs the shared fixed-pack example. |
| Checkout and subscriptions | Separate the first purchase from changes to an existing obligation | Both require a trusted payer. A portal request can never stand in for a purchase. |
| Usage and tokens | Separate counting completed activity from reserving prepaid units | Both need retry keys. They release work at different times. |
| Webhooks | Delivery integrity and reconciliation stand on their own | Event delivery alone never grants access. |

The marketplace lists the package. The plugin delivers Skills and the connection. The hosted MCP server exposes selected operations. The integrating app calls REST during real user requests. Inspect [the API map](../../plugins/salable/references/api.csv) for likely operations and verify current schemas before integration.

The plugin has no hooks, agents, remote application code or tool pre-approval. Its guides help Claude make decisions. Authorisation, tenant isolation and atomic state transitions belong in the application and services.
