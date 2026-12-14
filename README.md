# Building a Salable plugin for Claude Code

> “Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads.”

What should Claude ask before it starts writing code? We'll build a plugin around that question, then follow the feature from a pricing decision to a protected download.

**Here to use the plugin?** This checkpoint contains a minimal local package. Follow Lessons 02–03 to load the pricing Skill in Claude Code. No Salable account is needed.

## Follow the build

Each lesson adds one idea, a way to check it and a Git tag. Start with the developer's request, try the exercise, then compare your reasoning with the worked example.

| Checkpoint | Lesson | What you can check |
| --- | --- | --- |
| `lesson-01` | [Who gets the download?](docs/lessons/01-the-problem.md) | Decide whether two people on the same team should both get access. |
| `lesson-02` | [Load an empty plugin](docs/lessons/02-minimal-plugin.md) | Separate discovery from behaviour |
| `lesson-03` | [Teach Claude the first question](docs/lessons/03-pricing-skill.md) | Discover one Skill |
| `lesson-04` | [Measure what the Skill adds](docs/lessons/04-baseline.md) | Separate discovery from answer quality |
| `lesson-05` | [Load the catalogue model on demand](docs/lessons/05-references.md) | Explain two prices for one grant |
| `lesson-06` | [Separate access from pricing](docs/lessons/06-access.md) | Distinguish a seat from a purchase |
| `lesson-07` | [Ask once and keep the answer](docs/lessons/07-interaction.md) | Resolve duplicate plan names |

To read the first lesson from any later revision without changing your working tree, run these commands from the repository root.

```sh
git log --reverse --oneline --decorate
git show lesson-01:docs/lessons/01-the-problem.md
```

## Where we're heading

1. Load a minimal plugin locally, write a pricing Skill and compare Claude's answers with and without it.
2. Add access guidance when our first customer asks to share a subscription. Package the plugin in a marketplace.
3. Inspect a Salable catalogue through MCP, review a proposed change and verify what was saved in Test Mode.
4. Connect a reporting app to checkout and enforce access on the server. Explore seats, usage, prepaid credits and subscription changes.
5. Rehearse a clean installation and test the complete purchase journey before publishing instructions.

We'll distinguish examples from observed results throughout. A validated package, a working Skill and a purchase that unlocks a feature each need their own evidence.
