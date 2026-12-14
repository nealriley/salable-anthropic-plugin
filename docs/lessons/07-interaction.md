# Lesson 07 — Ask once and keep the answer

[Build index](../../README.md) · `lesson-07`

Both Skills need to handle a developer saying “Pro” when several products use the same name.

## What changed

A [shared guide](../../plugins/salable/references/interaction.md) distinguishes selecting a target from approving a change. Each Skill can still handle an unambiguous question directly.

## Try it

Run `sh scripts/evaluate.sh --case ambiguous-plan --runs 1`. Ask for Pro on one named product next. Check that Claude retains the answer. The unrelated CSS case tests the discovery boundary.

## What we verified

The ambiguous-plan comparison invoked pricing once and scored 1.00 in both arms. This checks the outcome of one ambiguous turn. We still need to test updates across turns.

The two Skills now share a file. Next we’ll test whether it travels with the installation.

[Source and further reading](https://code.claude.com/docs/en/skills)
