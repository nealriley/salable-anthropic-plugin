#!/bin/sh
set -eu
set +x
cd "$(dirname "$0")/.."
export CLAUDE_CONFIG_DIR="$HOME/.claude-salable-lessons"
export ENABLE_CLAUDEAI_MCP_SERVERS=false
unset SALABLE_API_KEY SALABLE_PROD_API_KEY
secret=${SALABLE_TEST_API_KEY:-}
unset SALABLE_TEST_API_KEY
[ -t 0 ] || { echo 'Open a terminal and run sh scripts/setup.sh'; exit 1; }
echo 'Welcome to Salable for Claude Code'
claude --version
sh scripts/install-workspace.sh
if ! claude auth status >/dev/null 2>&1; then
  echo 'Follow the Claude login link in your browser. Complete any code prompt here.'
  claude auth login
  claude auth status >/dev/null
fi
if [ -z "$secret" ]; then
  dashboard=https://salable.app/dashboard/api-keys
  echo "Open $dashboard and sign in to the intended workspace."
  echo 'Enable Test Mode, then copy the secret key (sk_test_). Paste it only at the hidden prompt.'
  if [ "${CODESPACES:-}" = true ]; then
    if [ -n "${BROWSER:-}" ] && command -v "$BROWSER" >/dev/null 2>&1; then
      "$BROWSER" "$dashboard" </dev/null >/dev/null 2>&1 &
    elif command -v xdg-open >/dev/null 2>&1; then
      xdg-open "$dashboard" </dev/null >/dev/null 2>&1 &
    fi
  fi
  printf 'Salable Test Mode key (hidden, Enter for design only): '
  previous=$(stty -g)
  trap 'stty "$previous"' EXIT
  trap 'exit 1' INT HUP TERM
  stty -echo
  IFS= read -r secret
  stty "$previous"
  trap - EXIT INT HUP TERM
  echo
fi
case "$secret" in
  '') echo 'Design only. Skip connected tasks until you supply a Test Mode key.' ;;
  sk_test_?*) export SALABLE_API_KEY="$secret" ;;
  *) echo 'Expected a Salable Test Mode key. Correct your Codespaces secret or unset SALABLE_TEST_API_KEY and retry.' >&2; exit 1 ;;
esac
unset secret
if [ -n "${SALABLE_API_KEY:-}" ]; then
  echo 'Checking the packaged MCP connection in a disposable profile...'
  node scripts/discover.mjs || { echo 'Discovery did not finish. See the preceding error. Retry with sh scripts/setup.sh'; exit 1; }
  echo 'Use /mcp to confirm plugin:salable:salable and /salable:catalogue for a read-only review.'
fi
echo 'For a guided lesson, ask Claude to teach you Salable using CLAUDE.md.'
echo 'Try /salable:pricing to design a £10 monthly CSV export plan.'
touch "$CLAUDE_CONFIG_DIR/started"
exec claude
