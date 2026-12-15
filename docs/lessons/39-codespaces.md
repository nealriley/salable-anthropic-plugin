# Lesson 39 — Build a Codespaces environment

[Build index](../../README.md) · `lesson-39`

Start with a [development container](../../.devcontainer/devcontainer.json). Its image supplies Node 24, Git, curl and jq before the repository opens. Only the container directory enters the build context.

Run `docker build -t salable-lessons .devcontainer` and then `docker run --rm salable-lessons bash -c 'whoami && node -v && jq --version'`. Expect node as the user and Node 24. This step needs no accounts or secrets.
