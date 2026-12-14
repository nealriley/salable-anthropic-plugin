# Lesson 29 — Count a completed export once

[Build index](../../README.md) · `lesson-29`

One successful download can produce two HTTP attempts. Which one should appear on the invoice?

## What changed

The [usage Skill](../../plugins/salable/skills/usage/SKILL.md) links a billable event to the [job identity](../../examples/reports/usage.mjs). The job belongs to the server, so a browser retry cannot choose the billable count.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Retry a job and compare its headers. Move it to another payer and compare again. Follow a 204 through to an eventual period total on paper.

## What we verified

The request test showed identical retries and distinct owners and jobs. Invalid counts fail locally. It cannot verify remote deduplication or queue delivery.

Next we’ll change the order of operations for prepaid credits.

[Source and further reading](https://salable.app/docs/recording-usage)
