# Lesson 04 — Measure what the Skill adds

[Build index](../../README.md) · `lesson-04`

Seeing the Skill in a menu tells us nothing about whether Claude will choose it, or whether the answer improves.

## What changed

The [first offer case](../../evals/first-offer/prompt.md) pairs a Skill invocation check with an independent outcome rubric. The [runner](../../scripts/evaluate.sh) stages our own reviewed cases inside a temporary plugin, where the CLI expects them. Raw reports stay local.

## Try it

Read the runner and graders before using them. It trusts this repository’s staged plugin and consumes signed-in model quota. Run `sh scripts/evaluate.sh --case first-offer --runs 1`. Compare the invocation indicator and the outcome score in both arms.

## What we verified

Claude Code 2.1.339 called the pricing Skill once. The first comparison scored 1.00 with the plugin and 1.00 without it. One run per arm shows no improvement on this question. It gives us a baseline, not a performance claim.

Next we’ll add a Salable-specific decision the baseline may miss.

[Source and further reading](https://code.claude.com/docs/en/plugin-evals)
