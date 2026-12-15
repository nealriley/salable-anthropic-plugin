# Lesson 39 — Build a Codespaces environment

[Build index](../../README.md) · `lesson-39`

Start with a [development container](../../.devcontainer/devcontainer.json). Its image supplies Node 24, Git, curl and jq before the repository opens. Only the container directory enters the build context.

Run `docker build -t salable-lessons .devcontainer` and then `docker run --rm salable-lessons bash -c 'whoami && node -v && jq --version'`. Expect node as the user and Node 24. This step needs no accounts or secrets.

Since this checkpoint the dev container also adds the [GitHub CLI feature](https://github.com/devcontainers/features/tree/main/src/github-cli). Codespaces signs `gh` in with the workspace token, so you can open pull requests from the terminal. Features apply in Codespaces and the dev container CLI, not in a plain `docker build`. CI now runs `devcontainer up` and checks the user, the tools and a repeat plugin install.
