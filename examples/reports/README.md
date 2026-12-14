# Monthly reports

A disposable localhost exercise with synthetic orders and two identities. Use Node.js 22.16 or newer. From the repository root run `node --test tests/reports.test.mjs` to exercise both identities without creating passwords or contacting a service.

To explore in a browser, supply two distinct disposable passwords privately through `REPORT_A_PASSWORD` and `REPORT_B_PASSWORD`. Run `node examples/reports/server.mjs`. Visit http://127.0.0.1:4318 as `alex_demo`, then as `sam_demo` in a separate browser profile. Use Ctrl-C to stop.

The demo uses HTTP Basic on loopback solely to exercise identity checks. Never deploy it or use real passwords. A real app should use its own authenticated session and tenant checks.

For a local rehearsal with no remote access, run `node --test tests/verify.test.mjs`. This starts the real loopback app with an in-memory Salable substitute. Watch the simulated buyer remain denied after a return URL until the service reports a grant. The second login stays denied after activation.

## Optional Test Mode journey

Without billing configuration the report stays free and the export is denied. Only after the approved fixture has been verified, supply its `SALABLE_PLAN_ID` and the server-only Test Mode `SALABLE_API_KEY` in the private process environment. The purchase button assumes the reviewed GBP 10 monthly personal plan. Use a clean workspace and fresh identities. Do not retry a pending purchase.

Confirm the denial before checkout. Use only Stripe test details. When you return, try the CSV again. The app obtains a fresh owner-scoped check every time. A fresh response can include an active grant in its grace period. There is no stored entitlement or offline signature verification in this demo. For a real app verify stored responses and handle revocation explicitly.

If Stripe shows success while the download still returns 403, wait and repeat the read checks in the [rehearsal](../../docs/architecture/rehearsal.md). The [test purchase record](../../docs/test-purchase.md) shows this delay and how we recovered an existing cart. Check Sam's direct request separately. Only report a successful checkout if an actual test subscription for Alex accounts for the changed access.
