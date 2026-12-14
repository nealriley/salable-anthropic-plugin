# Lesson 03 — Teach Claude the first question

[Build index](../../README.md) · `lesson-03`

Our empty package loads. The Lesson 01 ticket still turns on one missing detail. Does the purchase cover a person or a workspace?

## What changed

The [pricing Skill](../../plugins/salable/skills/pricing/SKILL.md) gives Claude a description for discovery and a short decision sequence for the review. Keeping CSV out of the trigger lets the same instructions apply to another protected action.

## Try it

Repeat the `plugin details` command from Lesson 02. In an empty project, load this plugin directory using its absolute path. Find pricing in the slash menu and try “Help me use Salable to charge £10 a month for downloads.” Compare the answer with “Each individual pays £10 a month for their own downloads.”

## What we verified

The inline inventory changed from zero Skills to one named `pricing`. The manifest passed strict validation. The two prompts above are exercises. Inventory alone cannot tell us which question Claude will ask.

Next we’ll compare the same prompt with and without the plugin.

[Source and further reading](https://code.claude.com/docs/en/skills)
