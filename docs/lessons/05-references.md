# Lesson 05 — Load the catalogue model on demand

[Build index](../../README.md) · `lesson-05`

The first evaluation tied. Now ask a more specific question. Should monthly and annual buyers of the same benefit get two different entitlements?

## What changed

The [offer guide](../../plugins/salable/references/offer-structure.md) lives inside the package. The pricing entry point refers to it through `${CLAUDE_PLUGIN_ROOT}` so a project elsewhere can use the same file. The trigger stays short.

## Try it

Compare “What should I charge?” with “Model the same export grant at £10 monthly or £100 annually in Salable.” For the latter, inspect the reference read and check whether the buyer can select exactly one cadence.

## What we verified

Validation passed. The CLI estimated about 65 always-on tokens before and after the change. The estimate does not prove a file was read. Check the tool trace when running the exercise.

Next we’ll isolate the decisions about beneficiaries that can change without repricing.

[Source and further reading](https://code.claude.com/docs/en/skills)
