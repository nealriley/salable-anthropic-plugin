# Release and compatibility decisions

The installed identity is `salable@salable-lessons`. The marketplace resolves the plugin directory. Only the plugin manifest declares its semantic version. Lesson tags identify learning checkpoints. They can share a package version while the repository is under development.

For release, increment the patch number for a compatible correction, minor for an added capability and major for a breaking migration after 1.0. Include instructions, reference and transport changes in version reviews. The local tutorial uses its own marketplace name to avoid silently replacing an existing installation. Before a future migration, disable the old plugin and separately configured Salable servers in a disposable profile and compare the actual command inventory. Do not depend on an old command alias.

## Release rehearsal

- Run `sh scripts/check.sh` and `sh scripts/upgrade-check.sh`. The second test creates a temporary catalogue with a simulated older version, installs it and restores the candidate manifest. It never edits the real checkout.
- Inspect changes since the preceding release, including permissions, destinations, any executable files, configuration variables and example data. A licence and listing icon require a separate decision before directory submission.
- Codespaces and CI install the latest Claude Code release at build time rather than pinning one. Record the CLI version each check actually used. Recheck names and tool counts in a fresh profile. Treat the server contract as independently versioned. Keep other host applications out of the compatibility claim.
- After an authorised publication, repeat installation from the actual distribution reference on a clean machine. Run `claude plugin marketplace update salable-lessons` and `claude plugin update salable@salable-lessons` from a previous version. Restart and inspect the resulting installed version and behaviour. Recheck any cache-sensitive reference files.
- For a broken local release, disable it and return to the last reviewed lesson in a disposable checkout. Reinstall and verify before continuing. Changing plugin code cannot undo catalogue or billing effects. Reconcile those independently.
