#!/bin/sh
# Lesson 19: two Claude sessions side by side, one with the Salable plugin and one without.
#   sh scripts/labs/compare.sh open    open windows "with" and "without", each in its own copy of the Reports app
#   sh scripts/labs/compare.sh close   close both windows
# "without" starts Claude with no MCP servers and no Skills. Nothing is sent until you type a prompt;
# each prompt you send uses your Claude plan or credits, like any other session.
set -eu
cd "$(dirname "$0")/../.."
state=${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}/lessons
tmux_() { tmux -L salable "$@"; }
case ${1:-} in
  open)
    [ -n "${TMUX:-}" ] || { echo 'Run this inside the Salable tmux session (sh scripts/setup.sh).' >&2; exit 1; }
    base=$state/compare
    rm -rf "$base"
    for side in with without; do
      mkdir -p "$base/$side"
      cp examples/reports-app/*.mjs examples/reports-app/README.md "$base/$side/"
    done
    tmux_ new-window -d -n with -c "$base/with" "claude"
    tmux_ new-window -d -n without -c "$base/without" "claude --strict-mcp-config --disable-slash-commands"
    echo 'Opened windows "with" and "without". Switch with: Ctrl-b w'
    echo "Each has its own copy of the app in $base, so their changes never touch this repository." ;;
  close)
    for side in with without; do tmux_ kill-window -t "$side" 2>/dev/null || true; done
    echo 'Closed.' ;;
  *) sed -n '2,6p' "$0"; exit 2 ;;
esac
