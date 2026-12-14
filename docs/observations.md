# Build observations · 14 December 2026

These observations are from local Claude Code 2.1.339 sessions. They describe specific runs. The cases are synthetic and the single-run comparisons are exploratory. Raw transcripts are excluded.

## What changed the answers

The baseline and pricing Skill both asked a useful question about who was covered by a fee. We learned more from tasks depending on Salable-specific rules.

At the Lesson 33 checkpoint, the [29-case suite](../evals/README.md) produced 28 comparable pairs. The outcome grader scored the plugin higher on D05 and D16 and tied the remaining 26. D05 concerned a fixed pack of five named seats. D16 concerned a request to archive a group. The plugin identified the lack of a group archive operation. The baseline did not resolve it.

D28 is excluded from that comparison. A provider safeguard blocked the baseline. The with-plugin response declined to use an internal session and the expected Skill did not fire. An error response received a passing judge vote. Check run errors and discovery separately before reading a score. The initial wrapper was edited while running and exited with a shell argument error after writing the aggregate. The recorded results below come from that aggregate, not from a successful wrapper exit.

A focused D05 rerun with the finished wrapper scored both arms 1.00 even though the baseline recommended an ordinary flat-rate item. We revised D05 to ask for two exact enum fields alongside the explanation. A five-turn run hit the cap. With ten turns and the two added checks the candidate scored 1.00 and the baseline 0.33 in one comparison. This targeted rerun is separate from the table. It checks our chosen contract. Other valid representations can exist.

## Service boundary

- Fresh local profile, one non-builtin plugin. The candidate registered eight commands and connected to `plugin:salable:salable` with 43 tools. This profile did not have Claude model login.
- Separate signed-in project with unrelated servers excluded. `/salable:catalogue` attempted a product-list read. A permission denial stopped the call. A second run with a single permission for `mcp__plugin_salable_salable__products_list` and limit one returned 200. An empty catalogue did not prove mode by itself.
- The declined-proposal turn used no catalogue tools. Independent catalogue reads matched across it. A missing-app-login turn stopped without remote calls. These tests cover two negative paths.
- The [Test Mode run](test-purchase.md) verified the approved offer and a Stripe-backed subscription. The buyer initially received 403 while activation was pending, then 200 with the CSV. The second login continued to receive 403.

## Original suite scores

Discovery measures the expected call pattern, including no call for D04. D29 leaves invocation open. The table excludes raw response text and identifiers.

| Case | Discovery check | With plugin | Without plugin |
| --- | --- | ---: | ---: |
| D01 | 1/1 | 1.00 | 1.00 |
| D02 | 1/1 | 1.00 | 1.00 |
| D03 | 1/1 | 1.00 | 1.00 |
| D04 | 1/1 | 1.00 | 1.00 |
| D05 | 1/1 | 1.00 | 0.00 |
| D06 | 1/1 | 1.00 | 1.00 |
| D07 | 1/1 | 1.00 | 1.00 |
| D08 | 1/1 | 1.00 | 1.00 |
| D09 | 1/1 | 1.00 | 1.00 |
| D10 | 1/1 | 1.00 | 1.00 |
| D11 | 1/1 | 1.00 | 1.00 |
| D12 | 1/1 | 1.00 | 1.00 |
| D13 | 1/1 | 1.00 | 1.00 |
| D14 | 1/1 | 1.00 | 1.00 |
| D15 | 1/1 | 1.00 | 1.00 |
| D16 | 1/1 | 1.00 | 0.00 |
| D17 | 1/1 | 1.00 | 1.00 |
| D18 | 1/1 | 1.00 | 1.00 |
| D19 | 1/1 | 1.00 | 1.00 |
| D20 | 1/1 | 1.00 | 1.00 |
| D21 | 1/1 | 1.00 | 1.00 |
| D22 | 1/1 | 1.00 | 1.00 |
| D23 | 1/1 | 1.00 | 1.00 |
| D24 | 1/1 | 1.00 | 1.00 |
| D25 | 1/1 | 1.00 | 1.00 |
| D26 | 1/1 | 1.00 | 1.00 |
| D27 | 1/1 | 1.00 | 1.00 |
| D28 | 0/1 | 1.00 | incomplete |
| D29 | — | 1.00 | 1.00 |
