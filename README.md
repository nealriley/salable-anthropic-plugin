<p align="center">
  <a href="https://salable.app"><img src="docs/assets/salable.svg" alt="Salable" width="72" height="72"></a>
</p>

<h1 align="center">Salable for Claude Code</h1>

<p align="center">
  Design pricing, review your catalogue and build checkout, access, usage and webhooks with <a href="https://salable.app">Salable</a>, from inside <a href="https://code.claude.com">Claude Code</a>.
</p>

<p align="center">
  <a href="https://codespaces.new/nealriley/salable-anthropic-plugin"><img src="https://github.com/codespaces/badge.svg" alt="Open in GitHub Codespaces"></a>
</p>

---

[Salable](https://salable.app) sits on top of your Stripe account and handles webhooks, entitlements, team access and hybrid pricing. This repository packages a Claude Code plugin for it, with three parts:

| Part | What it gives you |
| --- | --- |
| **Eight Skills** (`/salable:…`) | Guidance that asks the right questions before Claude writes billing code or changes your catalogue |
| **Hosted Salable tools** | Claude reads (and, with your approval, edits) your Test Mode catalogue through Salable's MCP server |
| **Terminal tools** | `scripts/api.sh` reads the [OpenAPI spec](https://salable.app/openapi.yaml) and calls the REST API with your key |

New to Salable? Start with the [Salable docs](https://salable.app/docs) and the [flat-rate quick start](https://salable.app/docs/flat-rate-quick-start).

## Get started

You need a [Claude Code](https://code.claude.com) account, and a Salable account for anything beyond design advice. Use a **Test Mode** secret key from [Salable → API Keys](https://salable.app/dashboard/api-keys). It starts with `sk_test_`.

### In GitHub Codespaces (recommended)

1. Click **Open in GitHub Codespaces** above. You can add your key as the Codespaces secret `SALABLE_TEST_API_KEY`, or paste it later at a hidden prompt.
2. When the Codespace opens, setup starts in the terminal. If it doesn't, run `sh scripts/setup.sh`.
3. Sign in to Claude when asked. If no key was supplied, setup opens Salable's API Keys page. Paste the Test Mode key at the hidden prompt, or press Enter to continue with design advice only.
4. Claude starts on the left, with a **Salable terminal** on the right. Your key is loaded in both and is never displayed.

Claude runs inside `tmux`, so a dropped connection doesn't stop it. Run `sh scripts/setup.sh` again to reattach. Stop the Codespace when you're done, to avoid compute charges.

### On your own machine

With Git, Node.js 22.16+ and Claude Code installed:

```sh
git clone https://github.com/nealriley/salable-anthropic-plugin.git
cd salable-anthropic-plugin
claude plugin marketplace add "$PWD"
claude plugin install salable@salable-lessons
```

To connect the Salable tools, start Claude Code with your Test Mode key in the environment, without writing it to a file or your shell history:

```sh
read -rs SALABLE_API_KEY && export SALABLE_API_KEY && claude
```

In Claude, run `/mcp` to confirm the `salable` server is connected. If another plugin or server called `salable` is enabled in the same profile, disable one of them first.

## Use the Skills

Type `/salable:` to see them. Each one starts by asking about your product, and none changes anything without showing you the exact change first.

| Skill | Use it to | Try asking |
| --- | --- | --- |
| `/salable:pricing` | Design or review a pricing model | "I want to charge £10 a month for CSV exports. Personal or per team?" |
| `/salable:catalogue` | Read, compare or change products and plans | "Show my Test Mode products and their prices. No changes." |
| `/salable:access` | Work out who can use a feature, and why not | "Two colleagues share a workspace. Why can only one export?" |
| `/salable:checkout` | Build checkout for a signed-in user | "Where should my app start a checkout, and what should it trust?" |
| `/salable:subscriptions` | Upgrades, seats, renewal, cancellation, invoices | "How do I move a customer from Pro to Team mid-month?" |
| `/salable:usage` | Record metered usage exactly once | "Which export should count if the user retries?" |
| `/salable:tokens` | Spend prepaid credits safely | "What happens when two jobs race for the last credit?" |
| `/salable:webhooks` | Verify, deduplicate and reconcile events | "How should my app recognise a repeated delivery?" |

## Use the API from the terminal

`scripts/api.sh` works in the Salable terminal, or anywhere `SALABLE_API_KEY` is set. It only reads. Catalogue changes go through `/salable:catalogue`, which shows them to you first.

```sh
sh scripts/api.sh ops entitlements                       # find operations in the OpenAPI spec
sh scripts/api.sh show get /api/entitlements/check       # read one operation's parameters
sh scripts/api.sh get '/api/products?limit=5'            # call the API with your Test Mode key
sh scripts/api.sh get "/api/entitlements/check?granteeId=USER_ID&owner=USER_ID"
```

`get` accepts only `sk_test_` keys and paths under `/api/`. It sends the key in a header, never on the command line. [API notes](docs/api-notes.md) records how the live API behaved when we tested it: what a `404` from the access check means, which fields are required, how idempotency keys and webhook signatures work, and some behaviour the spec doesn't mention.

For your own app's server, use [`@salable/sdk`](https://github.com/Salable/sdk) or plain HTTP. Salable's [example apps](https://github.com/Salable/examples) show each pricing model end to end.

## Stay safe

- **Use Test Mode only.** The hosted tools can make real changes, so review each permission prompt rather than allowing them all.
- **Never paste keys into the chat.** Use the hidden prompt or an environment variable.
- **Decide access on your server**, with your own user ID, on every request.

## Contribute

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for how the plugin is laid out, how to test a change and how to evaluate the Skills. In short:

```sh
sh scripts/check.sh          # offline checks: no key or model account needed
sh scripts/upgrade-check.sh  # installs the plugin in a throwaway profile and upgrades it
```

See also the [Skill design notes](docs/decisions/skill-boundaries.md), [release notes](CHANGELOG.md) and [evaluation guide](evals/README.md).

## Uninstall

In the profile where you installed it:

```sh
claude plugin uninstall salable@salable-lessons
claude plugin marketplace remove salable-lessons
```

Removing the plugin doesn't change anything in your Salable account.

## Links

[Salable](https://salable.app) · [Salable docs](https://salable.app/docs) · [Test Mode](https://salable.app/docs/testing-and-development) · [API keys](https://salable.app/dashboard/api-keys) · [OpenAPI spec](https://salable.app/openapi.yaml) · [Salable examples](https://github.com/Salable/examples) · [Claude Code plugins](https://code.claude.com/docs/en/plugins) · [Claude Code MCP](https://code.claude.com/docs/en/mcp)
