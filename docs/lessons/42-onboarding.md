# Lesson 42 — Install the local marketplace once

[Build index](../../README.md) · `lesson-42`

The [workspace installer](../../scripts/install-workspace.sh) runs after creation. It uses a dedicated profile and checks the local marketplace source. Run it twice in the Codespace. The second pass should report that the plugin is ready without another installation.

A [folder-open task](https://code.visualstudio.com/docs/debugtest/tasks) offers an interactive terminal on first use. If automatic tasks are disabled, run `sh scripts/setup.sh`. Reuse that command for future sessions. The launcher supplies the Test Mode key only to discovery and Claude. The discovery process checks a disposable profile. Use `/mcp` to inspect the signed-in session separately.
