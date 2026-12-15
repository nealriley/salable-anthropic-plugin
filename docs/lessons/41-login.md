# Lesson 41 — Separate Claude login from Salable access

[Build index](../../README.md) · `lesson-41`

Use GitHub’s [recommended secret](https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/configuring-dev-containers/specifying-recommended-secrets-for-a-repository) for a trusted checkout. Codespaces exposes that secret to the workspace. For session-only access skip it and use the hidden prompt.

Run `sh scripts/setup.sh`. The dedicated Claude profile checks login before prompting. Press Enter to practise without a key. Try a dummy value like `wrong` and expect a refusal. The prefix check catches mistakes. Only an authenticated read can verify access. This checkpoint stops before plugin installation.

The launcher on main now [selects the key](../../scripts/select-key.sh) before prompting. It tries `SALABLE_TEST_API_KEY`, then `SALABLE_API_KEY`. Each candidate must have the `sk_test_` prefix and pass the discovery check from lesson 18. A working key skips the prompt. A refused or unchecked key is reported by name, never by value, and the hidden prompt follows. Any other key is never sent.
