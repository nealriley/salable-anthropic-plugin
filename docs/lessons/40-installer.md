# Lesson 40 — Install Claude Code during the build

[Build index](../../README.md) · `lesson-40`

Run Anthropic’s [native installer](https://code.claude.com/docs/en/setup) as the same account that opens the workspace. The [Dockerfile](../../.devcontainer/Dockerfile) checks the selected version and disables background updates so the course and CI can move together.

Rebuild the image and run `docker run --rm salable-lessons claude --version`. Expect 2.1.339. If the installer fails, inspect the build log before attempting sign-in.
