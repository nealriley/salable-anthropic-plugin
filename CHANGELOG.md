# Changelog

## Unreleased

- Setup runs Claude inside a private tmux session (`tmux -L salable`) included in the image. A dropped connection leaves Claude running. Rerunning setup, or reopening the Codespace, reattaches. After a stop, setup offers to continue the last conversation in the dedicated profile. `SALABLE_NO_TMUX=1` opts out.
- Codespaces include the GitHub CLI. CI builds the dev container and checks its user, tools and a repeat plugin install.
- Codespaces and CI install the latest Claude Code release at build time instead of pinning 2.1.339. Background updates stay off inside a running workspace.
- Setup tries a supplied `SALABLE_TEST_API_KEY` before prompting and asks before trying a general `SALABLE_API_KEY`. A key is used only when it has the Test Mode prefix and the packaged connection accepts it, or the user accepts it after discovery cannot finish. Discovery now exits with 2 when the server refuses the connection. CI checks that refusal against the latest Claude Code.

## 0.2.0-rc.1 · 14 December 2026

Local candidate for review. No package has been published from this repository.

- Eight Claude Code Skills cover commercial modelling, catalogue review, access, checkout, subscriptions, measured usage, tokens and webhooks.
- One hosted MCP connection and a map of 119 API operations support inspection and integration planning.
- The sample app exercises two identities, an owner-scoped feature check and a Test Mode checkout adapter.
- Local checks and model comparisons are recorded separately from the [payment rehearsal](docs/architecture/rehearsal.md). The [purchase record](docs/test-purchase.md) covers the approved catalogue writes, Stripe sandbox redirect fix and buyer-only CSV download.

## 0.1.0 · Teaching checkpoints

The first manifest loaded without any Skills. Subsequent local checkpoints added guidance, examples and tests. Use the numbered lesson tags to follow that development rather than relying on this shared version.
