# Lesson 40 — Install Claude Code during the build

[Build index](../../README.md) · `lesson-40`

Run Anthropic’s [native installer](https://code.claude.com/docs/en/setup) as the same account that opens the workspace. The [Dockerfile](../../.devcontainer/Dockerfile) checks the selected version and disables background updates so the course and CI can move together.

Rebuild the image and run `docker run --rm salable-lessons claude --version`. Expect 2.1.339. If the installer fails, inspect the build log before attempting sign-in.

Since this checkpoint the image installs the `latest` release instead of a fixed version. Codespaces are meant to be disposable, so a rebuild takes the newest Claude Code and a running workspace keeps the version it was built with. CI installs the same release and logs its version. Expect the version reported by the build rather than 2.1.339. Add `--no-cache` to a local rebuild, otherwise Docker can reuse an older install. To reproduce an older run, pass `--build-arg CLAUDE_CHANNEL=2.1.339`. Version numbers in earlier lessons record what we observed at the time.
