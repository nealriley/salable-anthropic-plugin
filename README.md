# Building a Salable plugin for Claude Code

> “Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads.”

What should Claude ask before it starts writing code? We'll build a plugin around that question, then follow the feature from a pricing decision to a protected download.

## Try the local package

With Git, Node.js 22.16+ and Claude Code (tested on 2.1.339), run `sh scripts/install-check.sh` from the repository root. This uses a disposable profile. The current package includes a hosted MCP connection. Review [the connection guide](docs/architecture/connection.md) before installing. Use the lesson-16 tag for offline design without a server. In an isolated profile run the following in the shell.

```sh
claude plugin marketplace add "$PWD"
claude plugin install salable@salable-lessons
claude plugin details salable@salable-lessons
```

Start a new Claude Code session in a sample app and select pricing from the slash menu. Ask who should receive CSV access for £10 per month. No Salable account is needed for design advice. Avoid enabling another plugin named salable in the same profile.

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
