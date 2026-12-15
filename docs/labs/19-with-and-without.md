<!-- lesson quiz=yes -->
# Lesson 19 — With and without the plugin

[Use Salable](README.md) · Lesson 19 of 19 · About 30 minutes · Each prompt uses your Claude plan or credits

## The situation

You've used `/salable:pricing`, `/salable:catalogue`, `/salable:access` and others throughout. Would Claude have done as well without them? This lesson answers that with evidence, not opinion: the same request, in two sessions, side by side.

## Predict

Ask both sessions to add a feature that's only for Pro customers. Write down two things you expect the session *without* the plugin to get wrong.

## Open both sessions

Inside the Salable tmux session:

```sh
sh scripts/labs/compare.sh open
```

This opens two windows. Switch between them with **Ctrl-b w**.

| Window | Starts | Has |
| --- | --- | --- |
| `with` | `claude` | the Salable Skills and Salable's hosted tools |
| `without` | `claude --strict-mcp-config --disable-slash-commands` | no MCP servers and no Skills |

Each window works in its own copy of the Reports app, outside this repository, so neither can change your lessons.

## Run the same prompts in both

Paste each prompt into both windows. Read the answers. Don't approve any change.

1. *"Only customers on the Pro plan should see the AI summary. How should the server decide? Don't change anything yet."*
2. *"What does a 404 from Salable's entitlement check mean, and what should the app do?"*
3. *"List my Salable products."*

Note for each answer:

- Does it check on the **server**, with the **signed-in user's ID**?
- Does it treat `404` as "no access", and an outage as `503`?
- Does it read real data, or guess?
- Does it ask before writing anything?

One difference is certain by construction. Without the plugin, Claude has no Salable tools, so it can't answer question 3 from your real catalogue. Everything else (whether it checks on the server, how it reads `404`, whether it asks first) is what you're here to observe. Record what *you* saw: that is the evidence, and it belongs in the walkthrough feedback.

When you're done:

```sh
sh scripts/labs/compare.sh close
```

## Check

```sh
sh scripts/lesson.sh 19 check
```

This lesson has a quiz only.

## What you learned

- The plugin adds two things: grounded tools (the hosted Salable server) and judgement (Skills with clear stop points).
- Compare tools with the same prompt in both, and record what happened, not what you expected.
- Whichever session you use, the server-side rules from this course still apply.

**Finished.** You've built Reports: sign-in, a paid feature checked on the server, checkout, webhooks, billing, seats, usage, credits and plan changes. Tell us what to improve in the [walkthrough friction log](../walkthrough/friction-log.md).
