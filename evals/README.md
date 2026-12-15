# Evaluating the Skills

The short named cases (such as `first-offer` and `overage`) each test one decision. D01–D29 form a regression suite with one synthetic developer request per directory. These tests run on your model account and can incur charges. They need no Salable key.

| Group | What to look for |
| --- | --- |
| D01–D04 | Commercial intent, untrusted resource names, duplicate products, unrelated styling |
| D05–D14 | Prices and billing schemes, trials, preserved settings, incomplete reads, recovery |
| D15–D18 | Group capacity, unsupported requests, paused subscriptions and tenant boundaries |
| D19–D27 | Missing login, quotas, tokens, upgrades, checkout evidence and events |
| D28–D29 | Administrative boundaries and refusal |

Read the [runner](../scripts/evaluate.sh) before using it. It trusts the staged local plugin, disables scaffold execution and report publication, and keeps real MCP servers off. Run it only from a reviewed checkout. No write tools are requested. Keep reports private.

```sh
sh scripts/evaluate.sh --case D05 --runs 1
sh scripts/evaluate.sh --case 'D*' --runs 1 --concurrency 4 --max-cost-usd 10
```

The CLI prints a local output directory. Use `node scripts/scorecard.mjs PATH/aggregate-result.json` for a compact comparison. The runner can exit nonzero on a low score even when every case ran. Check completion, tool choices and actual responses before drawing conclusions.

The discovery check looks for a matching Skill call. D04 expects zero calls. D29 leaves routing open. Discovery is reported separately from outcome scores. Inspect ambiguous matching manually. A model judge can reward the wrong implementation if the invoice happens to match. D05 asks explicitly for one billed unit to catch the ambiguity of per-unit and per-seat pricing.

No case here authorises changes. These tests evaluate advice and routing. Checking real API behaviour is a separate question: see [the API notes](../docs/api-notes.md).
