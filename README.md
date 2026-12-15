# Building a Salable plugin for Claude Code

> “Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads.”

What should Claude ask before it starts writing code? We'll build a plugin around that question, then follow the feature from a pricing decision to a protected download.

**Local release candidate 0.2.0-rc.1** · [What changed](CHANGELOG.md) · [Skill design](docs/decisions/skill-boundaries.md) · [Contribute](CONTRIBUTING.md)

**Learning to build plugins?** Start at [Lesson 01](docs/lessons/01-the-problem.md) and follow the tagged commits. **Integrating Salable?** Choose one task below. We [verified one Stripe test purchase](docs/test-purchase.md) after recovering the original cart. Only the buyer could download the CSV. This package is for local testing in Claude Code.

## Try it in your browser

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/nealriley/salable-anthropic-plugin)

1. Review the repository before sharing a secret. On the creation page, optionally supply **SALABLE_TEST_API_KEY** from [Salable Test Mode](https://salable.app/docs/testing-and-development). Setup tries a supplied key first and continues without prompting when it connects. It asks before trying a general `SALABLE_API_KEY`, which may belong to another workspace. In a fork with your own secret, Claude opens ready to review your Test Mode catalogue. Skip it to use the hidden terminal prompt or explore pricing without Salable access.
2. Create the Codespace. The build installs Claude Code and prepares the local plugin. Allow the onboarding task if prompted. If no terminal opens, or when returning later, run `sh scripts/setup.sh` from the repository root. Claude runs inside tmux, so a dropped connection leaves it working. Setup reattaches to a running session, or offers to continue your last conversation after the Codespace has stopped.
3. Follow the Claude sign-in link in your browser. You need your own Claude Code access. Enter any requested login code in the terminal. If no key is supplied, or Salable refuses the supplied key, setup tries to open [Salable API Keys](https://salable.app/dashboard/api-keys). Select Test Mode and paste the secret key into the hidden terminal prompt, or press Enter for design only. Claude starts in that terminal. Keep keys and sign-in links out of chat.
4. Try `/salable:pricing` and ask how to charge £10 monthly for personal CSV downloads. With a test key, check `/mcp` and ask `/salable:catalogue` to list test products without changes. Review each permission. Then try `/salable:checkout` to explain checkout in the reports example.

[First-run checks and troubleshooting](docs/lessons/43-first-run.md) · Stop the Codespace after use to avoid unnecessary compute charges.

## Learn Salable hands-on

**New: [Use Salable](docs/labs/README.md)** walks through adding Salable to a Reports app you can sign in to, using the plugin and `curl` against the REST API. It is being built on this branch, and lessons appear in the index as they are finished.

## Choose a task

| Skill | Try asking |
| --- | --- |
| `/salable:pricing` | How would five named editors cost £49 total per month? |
| `/salable:access` | Two colleagues share a workspace. Why can only one export? |
| `/salable:catalogue` | Show the current Pro offer and identify missing information. No changes. |
| `/salable:checkout` | Where should this signed-in app start a personal checkout? |
| `/salable:subscriptions` | How can I change new prices while preserving current subscribers? |
| `/salable:usage` | Which export event should count if the user retries? |
| `/salable:tokens` | How do two simultaneous jobs compete for the last credit? |
| `/salable:webhooks` | How should my app recognise a repeated delivery? |

These are the names registered in Claude Code 2.1.339. Codespaces and CI now build with the latest release, so check the menu for your installation. Use only the intended Test Mode workspace for connected requests. The hosted server exposes real mutations. Never grant blanket permissions.

## Try the local package

With Git, Node.js 22.16+ and a current Claude Code release, run `sh scripts/install-check.sh` from the repository root. This uses a disposable profile. The current package includes a hosted MCP connection. Review [the connection guide](docs/architecture/connection.md) before installing. Use the lesson-16 tag for offline design without a server. In an isolated profile run the following in the shell.

```sh
claude plugin marketplace add "$PWD"
claude plugin install salable@salable-lessons
claude plugin details salable@salable-lessons
```

Start a new Claude Code session in a sample app and select pricing from the slash menu. Ask who should receive CSV access for £10 per month. No Salable account is needed for design advice. Avoid enabling another plugin named salable in the same profile.

## Follow the build

[Reusable authoring guide](docs/authoring.md) · [Evaluation results and limitations](docs/observations.md) · [Replay the tagged history](scripts/replay.sh)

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
| `lesson-08` | [Install the plugin from a local marketplace](docs/lessons/08-marketplace.md) | Rehearse installation and updates |
| `lesson-09` | [Find the unit of value](docs/lessons/09-discovery.md) | Compare selling access with selling consumption |
| `lesson-10` | [Price an individual export plan](docs/lessons/10-personal-plan.md) | Check a personal plan against two logins |
| `lesson-11` | [Check the first invoice and the renewal](docs/lessons/11-cadence.md) | Calculate monthly and annual checkout totals |
| `lesson-12` | [Keep an add-on compatible](docs/lessons/12-trials.md) | Reject incompatible purchases without blocking add-ons |
| `lesson-13` | [Charge once for five named editors](docs/lessons/13-fixed-seats.md) | Check the invoice and seat count separately |
| `lesson-14` | [Bill only the excess](docs/lessons/14-overage.md) | Test exports 999, 1000 and 1001 |
| `lesson-15` | [Sell prepaid export credits](docs/lessons/15-allowances.md) | Choose reset, carry-over or top-up |
| `lesson-16` | [Separate lifetime rights from receipts](docs/lessons/16-lasting-access.md) | Distinguish a payment from an ongoing grant |
| `lesson-17` | [Connect to the hosted catalogue](docs/lessons/17-connection.md) | Verify the transport separately from authentication |
| `lesson-18` | [Inspect the installed commands and server](docs/lessons/18-discovery-check.md) | Identify the effective MCP namespace |
| `lesson-19` | [Read the current offer](docs/lessons/19-catalogue.md) | Recognise an empty result and a partial result |
| `lesson-20` | [Review an exact proposal](docs/lessons/20-approval.md) | Distinguish a selection from approval |
| `lesson-21` | [Provision one approved test offer](docs/lessons/21-test-offer.md) | Verify £10 monthly and csv_export |
| `lesson-22` | [Keep a narrow edit narrow](docs/lessons/22-updates.md) | Retain the annual price, grants and trial |
| `lesson-23` | [Recover from an ambiguous save](docs/lessons/23-recovery.md) | Distinguish a timeout from a rejected write |
| `lesson-24` | [Give Alex and Sam a real endpoint](docs/lessons/24-reporting-app.md) | Observe CSV access before payment is introduced |
| `lesson-25` | [Start checkout as the signed-in buyer](docs/lessons/25-checkout.md) | Reject forged owner and plan values |
| `lesson-26` | [Protect the file on the server](docs/lessons/26-export.md) | Compare a direct download under two identities |
| `lesson-27` | [Replace an editor at capacity](docs/lessons/27-seats.md) | Reject a sixth member and cross-workspace edits |
| `lesson-28` | [Manage an existing subscriber](docs/lessons/28-subscription.md) | Choose proration and cancellation timing |
| `lesson-29` | [Count a completed export once](docs/lessons/29-usage.md) | Reuse the job identity after a lost response |
| `lesson-30` | [Spend the last credit](docs/lessons/30-tokens.md) | Test a race for one remaining unit |
| `lesson-31` | [Recognise a redelivery](docs/lessons/31-webhooks.md) | Verify signatures and duplicate handling |
| `lesson-32` | [Trace a missing export](docs/lessons/32-diagnosis.md) | Find the first disagreement in a paid user journey |
| `lesson-33` | [Compare behaviour across 29 requests](docs/lessons/33-evaluations.md) | Check routing and commercial reasoning separately |
| `lesson-34` | [Rehearse the purchase in isolation](docs/lessons/34-rehearsal.md) | Tell a test grant from a Stripe purchase |
| `lesson-35` | [Automate package and application checks](docs/lessons/35-checks.md) | Run checks without a model account |
| `lesson-36` | [Rehearse an upgrade](docs/lessons/36-updates-and-versions.md) | Compare package versions and lesson tags |
| `lesson-37` | [Prepare the local release candidate](docs/lessons/37-release-candidate.md) | Review the install path and remaining release gates |
| `lesson-38` | [Return to the support ticket](docs/lessons/38-retrospective.md) | Reproduce the build and audit the evidence |
| `lesson-39` | [Build a Codespaces environment](docs/lessons/39-codespaces.md) | Check Node and the non-root user |
| `lesson-40` | [Install Claude Code during the build](docs/lessons/40-installer.md) | Verify the executable before sign-in |
| `lesson-41` | [Separate Claude login from Salable access](docs/lessons/41-login.md) | Try the hidden prompt |
| `lesson-42` | [Install the local marketplace once](docs/lessons/42-onboarding.md) | Reopen the workspace without duplicating the plugin |
| `lesson-43` | [Verify the first run](docs/lessons/43-first-run.md) | Distinguish discovery from a successful read |

To read the first lesson from any later revision without changing your working tree, run these commands from the repository root.

```sh
git log --reverse --oneline --decorate
git show lesson-01:docs/lessons/01-the-problem.md
```

## Reproduce a checkpoint

Run these commands from this repository to inspect the first marketplace without changing the current branch.

```sh
lesson=$(mktemp -d)
git archive lesson-08 | tar -x -C "$lesson"
(cd "$lesson" && sh scripts/install-check.sh)
git diff lesson-07 lesson-08 -- .claude-plugin
```

For the current revision run `sh scripts/check.sh` followed by `sh scripts/upgrade-check.sh`. These require the Claude Code binary but no model login. See the [reports example](examples/reports/README.md), [evaluation guide](evals/README.md) and [authenticated rehearsal](docs/architecture/rehearsal.md) for separate checks.

## Remove a local installation

In the profile where you installed the package run `claude plugin uninstall salable@salable-lessons` and then `claude plugin marketplace remove salable-lessons`. Restart Claude Code and verify the inventory. Removing a plugin has no effect on existing Salable resources.
