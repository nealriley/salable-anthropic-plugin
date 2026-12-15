#!/bin/sh
set -eu
set +x
cd "$(dirname "$0")/.."
[ -t 0 ] || { echo 'Open a terminal and run sh scripts/setup.sh'; exit 1; }
# Run Claude inside a private tmux server so a dropped browser connection leaves it running.
# Running setup again reattaches. SALABLE_NO_TMUX=1 runs in this terminal instead.
# The tmux server inherits this terminal's environment, as any Codespaces terminal does.
# A key typed at the hidden prompt stays inside the inner launcher and Claude.
if [ -z "${TMUX:-}" ] && [ "${SALABLE_NO_TMUX:-}" != 1 ] && command -v tmux >/dev/null 2>&1; then
  if tmux -L salable has-session -t salable 2>/dev/null; then
    echo 'Reattaching to your running Salable session.'
    exec tmux -L salable attach-session -t salable
  fi
  # Keep a failure on screen; otherwise tmux would close the window with the message.
  exec tmux -L salable -f "$PWD/scripts/tmux.conf" new-session -s salable -c "$PWD" \
    'sh scripts/setup.sh || { printf "Setup stopped. Press Enter to close. "; read -r _; }'
fi
export CLAUDE_CONFIG_DIR="$HOME/.claude-salable-lessons"
export ENABLE_CLAUDEAI_MCP_SERVERS=false
# Keep supplied keys away from every process except the key check and the final Claude session.
supplied_test=${SALABLE_TEST_API_KEY:-}
supplied=${SALABLE_API_KEY:-}
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY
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
# Conversations live in the dedicated profile, so a bare `claude --resume` cannot see them.
set --
history="$CLAUDE_CONFIG_DIR/projects/$(pwd -P | sed 's/[^A-Za-z0-9]/-/g')"
if ls "$history"/*.jsonl >/dev/null 2>&1; then
  printf 'Continue your last conversation? [Y]es, [n]ew, [l]ist earlier ones: '
  IFS= read -r answer || answer=
  case $answer in
    [Nn]*) ;;
    [Ll]*) set -- --resume ;;
    *) set -- --continue ;;
  esac
fi
if [ $# -eq 0 ]; then
  echo 'For a guided lesson, ask Claude to teach you Salable using CLAUDE.md.'
  echo 'Try /salable:pricing to design a £10 monthly CSV export plan.'
fi
mkdir -p "$CLAUDE_CONFIG_DIR" && touch "$CLAUDE_CONFIG_DIR/started"
# Inside tmux, open the practice terminal beside Claude. SALABLE_NO_PRACTICE=1 skips it.
if [ -n "${TMUX:-}" ] && [ "${SALABLE_NO_PRACTICE:-}" != 1 ]; then sh scripts/practice.sh open || true; fi
sh scripts/port.sh warn || true
exec claude "$@"
