# Lesson 19 — Read the current offer

[Build index](../../README.md) · `lesson-19`

A developer asks to see Pro. A lookup might return an empty page, two plausible plans or one plan with hidden child pages.

## What changed

The [catalogue Skill](../../plugins/salable/skills/catalogue/SKILL.md) resolves a real product and asks for expanded plan data. Pricing advice still works without a connection.

## Try it

Try “Show my Salable Pro prices. Do not change anything.” Compare an empty response, two matching plan names and a price with `hasMore` on its tiers. Require a different answer for each.

## What we verified

Direct authenticated hosted MCP reads for products, plans and entitlements returned 200 with empty lists and no next page. The advertised plan read accepts an array of expansions. Empty data does not establish a workspace or prove a successful plan read.

Next we’ll keep a reviewable proposal separate from a saved offer.

[Source and further reading](https://salable.app/docs/mcp)
