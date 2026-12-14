# Monthly reports

A disposable localhost exercise with synthetic orders and two identities. Use Node.js 22.16 or newer. From the repository root run `node --test tests/reports.test.mjs` to exercise both identities without creating passwords or contacting a service.

To explore in a browser, supply two distinct disposable passwords privately through `REPORT_A_PASSWORD` and `REPORT_B_PASSWORD`. Run `node examples/reports/server.mjs`. Visit http://127.0.0.1:4318 as `alex_demo`, then as `sam_demo` in a separate browser profile. Use Ctrl-C to stop.

The demo uses HTTP Basic on loopback solely to exercise identity checks. Never deploy it or use real passwords. A real app should use its own authenticated session and tenant checks.
