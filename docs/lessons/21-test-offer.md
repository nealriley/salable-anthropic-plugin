# Lesson 21 — Provision one approved test offer

[Build index](../../README.md) · `lesson-21`

An approved sketch needs real IDs before a developer can build checkout. The app must already have trusted authentication. Readers needing a sample can return to this exercise after Lesson 24.

## What changed

The [provisioning guide](../../plugins/salable/references/provision.md) maps the Reports Lesson 21 offer to one product, one entitlement and one plan. The [example test](../../tests/offer.test.mjs) parses the actual example to catch accidental price changes.

## Try it

Run `node --test tests/offer.test.mjs`. In a disposable project with the intended profile, try `/salable:catalogue` and decline the draft first. Check the catalogue again. Proceed only under the guide’s independent mode, app and approval checks. Verify by a separate expanded plan read.

## What we verified

A signed-in session in an empty project with only the plugin server exposed 43 tools. Without permission the read was denied. A one-call permission for `mcp__plugin_salable_salable__products_list` returned 200. A separate decline turn produced zero tool calls. Before and after reads agreed. The local payload check passed. After the tagged lesson, [the approved Test Mode run](../test-purchase.md) created one product, one entitlement and one plan. An independent read confirmed 1,000 pence every month and the linked CSV entitlement.

Next we’ll protect existing offers from accidental changes.

[Source and further reading](https://salable.app/docs/testing-and-development)
