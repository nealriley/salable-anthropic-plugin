# Contributing a lesson or Skill

Start with a real developer decision. Supply a synthetic prompt, a plausible incorrect answer and the observation that distinguishes them. Test an unrelated request as well. Avoid examples that depend on private code, account records or internal services.

1. Check the closest existing Skill. Prefer a conditional guide for another example of the same decision. Create a new Skill only when the developer would ask for it independently.
2. Keep permissions and stop conditions visible at the point of action. Document which component enforces the rule. Never use a broad MCP grant to make an evaluation pass.
3. Add an offline test, a behavioural case or both. Keep guides inside the plugin. Put developer-only fixtures and tests outside the distributed package. Check installed files and verify source links.
4. Run `sh scripts/check.sh` and `sh scripts/upgrade-check.sh`. Review model costs before running [evaluations](evals/README.md). No authenticated fixture belongs in normal CI.
5. Document what changed, the meaningful result, any limitation and the next question. Update the README index, release notes and relevant [compatibility decisions](docs/architecture/releases.md). Keep one teaching change per commit. Use an annotated `lesson-NN` tag only for a new lesson. Preserve existing tags.

## Evidence and privacy

Publish only synthetic examples and sanitised observations. Keep keys, identifiers, checkout links, raw tool results, evaluation reports and local settings out of Git. Inspect the staged diff and Git author identity before sharing. Never push a tag, submit a directory listing, create a billable resource or use a production credential as part of a routine documentation change.
