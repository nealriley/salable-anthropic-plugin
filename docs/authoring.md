# A field guide for the next plugin author

Use this sequence to build a different plugin. Replace the reporting example with a decision that keeps coming up in your own work. The commands below assume a complete clone of this repository.

## 1. Pick an ambiguity that changes the result

Start with two plausible interpretations. A £49 fee could cover a group of five or charge each editor individually. A useful test makes the difference observable. Ask what appears on the invoice and who can use the sixth seat.

For another domain try “ship the update”. Does the developer want a review, a release candidate or publication? A small instruction that preserves that distinction can be worth more than a list of every release API.

## 2. Load a package before adding behaviour

```sh
git show lesson-02:plugins/salable/.claude-plugin/plugin.json
git diff lesson-02 lesson-03 -- plugins
```

Use the [manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference) to choose an identity. Inspect the inventory with `claude --plugin-dir PATH plugin details NAME`. Write one Skill description using the words a developer would actually type. Pair a request that should trigger it with one that should stay outside its scope.

## 3. Make the baseline easy to beat honestly

Give the model the same fictional task with and without the plugin. Write the success condition before running it. Ask whether Claude chose the Skill, whether it took the right action and whether the end result matched. Keep these observations separate.

In [Lesson 13](lessons/13-fixed-seats.md), £49 and five times £9.80 produce the same total. If the invoice must contain one billed unit, the grader has to examine the billing representation. Combine examples, machine checks and review of actual answers. [Anthropic’s eval guide](https://code.claude.com/docs/en/plugin-evals) describes the baseline and grader types.

## 4. Split guidance when the developer's question changes

Move longer examples into a guide inside the plugin. Point to it from the Skill only when a decision needs it. Add an independent Skill when a developer can ask the question without doing the earlier task. See the [boundary decisions](decisions/skill-boundaries.md) and [Anthropic’s authoring advice](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).

Keep critical stopping conditions in the entry point. A guide can be absent or unreadable. Apply authorisation, validation and concurrency rules in the product itself.

## 5. Connect a service last

Before adding a write, show a read, its target and its limits. Test a rejected permission. Show exactly what the developer is approving, invalidate approval if the state changes and read back the result. Design for a timeout after the first successful operation. Verify the application’s behaviour under two different identities.

For a plugin without a service, the equivalent evidence might be a diff, a dry run and a local test. Leave out the MCP server if it solves no problem for your user.

## 6. Teach through the history

A useful checkpoint has a question, one reason for changing code, a runnable check and an honest limitation. Keep lessons near the code, tag the commits and try replaying them from archived files before sharing. If you need an untracked helper to get through a lesson, a reader will get stuck there too.

```sh
git log --reverse --oneline --decorate
git diff lesson-16 lesson-17 -- plugins
git diff lesson-24 lesson-26 -- examples tests
sh scripts/replay.sh
```

The [replay script](../scripts/replay.sh) checks consecutive tagged commits in disposable directories. It runs applicable local checks only. It never invokes a model or sends a hosted catalogue request. Only run historical code you have reviewed. Use a full clone with lesson tags.

## 7. Publish only claims you can reproduce

A local install, a hosted install, an authenticated read, a service write and a successful checkout are separate claims. Give the user the installation path actually tested. Keep a [release record](architecture/rehearsal.md) and return to the original support question. If the test cannot tell Alex and Sam apart, the plugin has not finished teaching the integration.
