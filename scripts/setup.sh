#!/bin/sh
set -eu
set +x
cd "$(dirname "$0")/.."
export CLAUDE_CONFIG_DIR="$HOME/.claude-salable-lessons"
export ENABLE_CLAUDEAI_MCP_SERVERS=false
# Keep supplied keys away from every process except the key check and the final Claude session.
supplied_test=${SALABLE_TEST_API_KEY:-}
supplied=${SALABLE_API_KEY:-}
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY
[ -t 0 ] || { echo 'Open a terminal and run sh scripts/setup.sh'; exit 1; }
echo 'Welcome to Salable for Claude Code'
claude --version
sh scripts/install-workspace.sh
if ! claude auth status >/dev/null 2>&1; then
  echo 'Follow the Claude login link in your browser. Complete any code prompt here.'
  claude auth login
  claude auth status >/dev/null
fi
key=$(SALABLE_TEST_API_KEY=$supplied_test SALABLE_API_KEY=$supplied sh scripts/select-key.sh)
unset supplied_test supplied
if [ -n "$key" ]; then
  export SALABLE_API_KEY="$key"
  echo 'Use /mcp to confirm plugin:salable:salable and /salable:catalogue for a read-only review.'
else
  echo 'Design only. Skip connected tasks until you supply a working Test Mode key.'
fi
unset key
echo 'For a guided lesson, ask Claude to teach you Salable using CLAUDE.md.'
echo 'Try /salable:pricing to design a £10 monthly CSV export plan.'
touch "$CLAUDE_CONFIG_DIR/started"
exec claude
