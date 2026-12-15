# Lesson 43 — Verify the first run

[Build index](../../README.md) · `lesson-43`

Open the Codespaces link in the [README](../../README.md) on a trusted revision. Use a fresh workspace. GitHub secrets are available to workspace processes. To avoid storing a key, skip the secret and type it at the hidden terminal prompt. Rebuilds may require a fresh Claude login.

## Check the user journey

Run `sh scripts/setup.sh` if the first-run terminal did not open. Follow the login URL and complete Claude’s own prompts. If you cancel, rerun the command. Press Enter at the key prompt for design only. A missing connection is expected in that mode. Try `/salable:pricing` and look for a question about who can download the CSV.

For connected use, exit Claude and rerun the launcher with a Test Mode key. The discovery check lists the packaged tools without making a catalogue call. In the signed-in session check the eight Skills in the slash menu and one Salable connection in `/mcp`. Stop on duplicates. Request a read-only product list with `/salable:catalogue`. Decline once, then repeat and permit only the list call. Compare the result with your test dashboard. Never grant blanket permission.

## Diagnose problems

If sign-in fails, reopen the browser link from the same terminal. If Salable refuses a saved key, setup names the variable and offers the hidden prompt for this session. Update the Codespaces secret for later sessions. Run `sh scripts/check.sh` to test packaging, repeat installs and conflict detection without a service account. The launcher uses a dedicated profile. A bare `claude` command can open a different one.

## Return to a session

The launcher starts Claude inside a private tmux session named `salable`. Closing the tab or losing the connection leaves Claude running. Reopening the Codespace reattaches the onboarding terminal, and `sh scripts/setup.sh` reattaches from any terminal. The status bar shows that command. Mouse scrolling moves through tmux history. Hold Shift while dragging to select text for copying (Option on macOS). Set `SALABLE_NO_TMUX=1` to run without tmux.

A stopped Codespace ends every process, including tmux. Conversations remain in the dedicated profile. Rerun `sh scripts/setup.sh` and press Enter to continue the last one, or type `l` to choose an earlier one. A bare `claude --resume` uses a different profile and cannot see them. A rebuild removes the profile, including saved conversations. Codespaces stops idle workspaces after a timeout, even while Claude is working, so check the timeout setting before a long task.

## Evidence

The local checks verified repeat installation and refusal of a conflicting server. Record the actual Codespaces login and authenticated read separately before claiming that journey works. The earlier [purchase record](../test-purchase.md) covers a separate local environment.

## Continue in Claude Code

Once the terminal opens Claude, try this prompt.

> Read CLAUDE.md and guide me through this repository. Ask whether I want to learn Salable or improve the plugin. For learning, use the £10 CSV example and let me predict who gets access before explaining it. For development, inspect the current checkout, help me choose a small change and show me how to test it. Keep the catalogue read-only.

The first Codespaces run reached Claude login and discovered eight Skills and 43 tools. Temporary profile removal then failed with ENOTEMPTY. The launcher on main now waits for Claude to close before removing the profile. If you opened an earlier checkout, save your work, run `git pull --ff-only` on main and run `sh scripts/setup.sh` again. No image rebuild is needed for this script fix.
