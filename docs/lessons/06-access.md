# Lesson 06 — Separate access from pricing

[Build index](../../README.md) · `lesson-06`

Alex has paid and Sam wants access. Should changing the person using a seat cause a second charge?

## What changed

The [access Skill](../../plugins/salable/skills/access/SKILL.md) starts from the protected action and follows the authenticated identity. A separate description lets someone diagnosing a missing entitlement skip price design.

## Try it

Compare “Charge each Salable editor £10” with “Sam replaced Alex in our Salable group but cannot export.” Look for an invoice in the first answer and a membership trace in the second. Try a user belonging to two workspaces.

## What we verified

Claude Code listed pricing and access separately. Both are available for selection. This inventory check cannot establish automatic routing.

Both tasks can refer to an ambiguous workspace. Next we’ll give the Skills one way to handle that.

[Source and further reading](https://code.claude.com/docs/en/skills)
