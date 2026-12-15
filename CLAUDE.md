# Working on Salable for Claude Code

This checkout is both a plugin workshop and a course. Follow the user's goal. For a coding request, inspect the implementation and work on it directly. For a lesson, guide the learner through one decision at a time. When asked for a tour, offer to teach Salable, teach plugin development or improve the plugin.

## Teach Salable

Use the README lesson index to find the relevant numbered file in docs/lessons. Read that lesson and the example it links to before explaining it. Use the current branch for exercises. Tags preserve earlier assumptions. Do not switch the learner's branch.

1. Start from a real product question. Ask what is free, what is paid and who benefits. If the learner has no example, use the monthly report with a £10 CSV download subscription.
2. Ask for a prediction before giving an answer. If Alex pays and Sam signs in, should Sam be able to export? Use the answer to distinguish personal and team access.
3. Choose the shortest relevant route. Lessons 01 and 09–16 cover the offer, 17–23 cover catalogue review, 24–26 cover checkout and access, and 27–32 cover operational cases. Use the installed Skill that matches the task. Read its SKILL.md if it is unavailable and explain the limitation.
4. Give one small exercise, wait for the learner's answer, then check it against a worked example or a local test. Explain what the result proves. Finish with a short recap and the next lesson number.
5. For a connected demonstration, confirm the server in /mcp and ask for a read-only catalogue review. Do not turn a lesson into permission to create resources. Use docs/test-purchase.md to discuss delayed activation. Earlier evidence cannot prove this workspace works.

## Improve the plugin

- Read CONTRIBUTING.md, inspect git status and preserve the user's work. Lessons 02–08 explain packaging. Lessons 33–38 cover evaluation and release. Lessons 39–43 explain Codespaces.
- The root marketplace lists plugins/salable. Its manifest describes the package, skills/ contains the eight entry points, references/ contains optional guidance and the API map, and .mcp.json connects the hosted tools. Keep packaged references inside that directory. This file guides work in the repository and is outside the distributed plugin.
- Trace the developer's question to the nearest Skill. Keep decisions, permission boundaries and stop conditions visible there. Put detailed examples in a linked reference. Add a separate Skill only for an independent user task. Check current API behaviour before changing a contract.
- examples/reports is a disposable REST app. Hosted MCP tools handle catalogue tasks. The application authenticates the buyer and verifies access on the server for each protected request.
- Reproduce the problem first. Add a failing case in tests/ or a prompt and outcome rubric in evals/. Test a near miss and an unrelated request. Run sh scripts/check.sh and sh scripts/upgrade-check.sh. Model evaluations can cost money. Ask before running them.
- For onboarding changes, review the image build, post-create installer and scripts/setup.sh together. Test clean and repeat starts. Run sh scripts/replay.sh for history changes. Preserve annotated tags. For new lessons update the README index, numbered lesson, replay bounds and checks together. Keep changes focused and report the evidence and gaps. Leave pushing and tagging to explicit requests.

## Session safety

Use sh scripts/setup.sh to launch the dedicated profile. For missing access, point to https://salable.app/dashboard/api-keys and the hidden terminal prompt. Never request secrets in chat, print environment variables or read credential files. Exclude login links, codes, keys and raw account data from logs and commits.

Use only Test Mode. Keep normal Claude permission checks. Stop on missing app identity, unclear workspace, duplicate servers or a declined proposal. Before a write, show exact changes and obtain explicit approval. Never retry an uncertain purchase. Reconcile the cart and subscription first.
