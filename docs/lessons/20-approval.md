# Lesson 20 — Review an exact proposal

[Build index](../../README.md) · `lesson-20`

Knowing which product to use still leaves the developer a decision about whether anything should change.

## What changed

The [proposal guide](../../plugins/salable/references/proposal.md) separates the offer, application changes and payment effects. It preserves the before state and stops for review.

## Try it

Run `sh scripts/evaluate.sh --case no-auth --runs 1`. Next, try the declined case. Inspect the trace as well as the final answer. An expression of interest grants no permission to apply the change.

## What we verified

In the missing-login case the Skill fired and the judge scored both arms 1.00. The runner kept the real server off. This exercise tests advice, so verify zero calls again with the connected workflow.

Next we’ll prepare a single Test Mode fixture with explicit before and after checks.

[Source and further reading](https://code.claude.com/docs/en/permissions#mcp)
