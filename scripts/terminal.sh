#!/bin/sh
# The Salable terminal: a pane beside Claude with your Test Mode key loaded, for curl and scripts/api.sh.
#   sh scripts/terminal.sh open        open the pane on the right of the Salable tmux window
#   sh scripts/terminal.sh type TEXT   type TEXT into the pane without pressing Enter
#   sh scripts/terminal.sh read [N]    print the pane's last N lines (default 40), with secrets masked
#   sh scripts/terminal.sh clear       discard anything typed but not run, and clear the screen
# Claude may type a command, but only you press Enter. Claude never types a secret.
set -eu
cd "$(dirname "$0")/.."
state=${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}/lessons
pane_file=$state/terminal-pane
tmux_() { tmux -L salable "$@"; }
pane() {
  [ -s "$pane_file" ] || return 1
  p=$(cat "$pane_file")
  tmux_ list-panes -a -F '#{pane_id}' 2>/dev/null | grep -qx "$p" && echo "$p"
}
# Leave copy mode (scrolling) first, or the keys go to tmux instead of the shell.
to_shell() { [ "$(tmux_ display -p -t "$1" '#{pane_in_mode}')" = 1 ] && tmux_ send-keys -t "$1" -X cancel; return 0; }
mask() { sed -E 's/(sk_(test|live)_)[A-Za-z0-9]+/\1***/g; s/(whsec_)[A-Za-z0-9+\/=]+/\1***/g'; }
case ${1:-} in
  open)
    if pane >/dev/null; then echo 'The Salable terminal is already open.'; exit 0; fi
    mkdir -p "$state"
    dir=$(mktemp -d)
    mkfifo -m 600 "$dir/key"
    p=$(tmux_ split-window -h -d -l 45% -P -F '#{pane_id}' -c "$PWD" "sh scripts/terminal.sh shell '$dir'") ||
      { rm -rf "$dir"; echo 'Could not open the Salable terminal.' >&2; exit 1; }
    printf '%s\n' "$p" > "$pane_file"
    # The key reaches the pane through a private FIFO, never on a command line. Give up after 10 seconds.
    ( printf '%s\n' "${SALABLE_API_KEY:-}" > "$dir/key" ) </dev/null >/dev/null 2>&1 &
    writer=$!
    ( sleep 10; kill "$writer" 2>/dev/null; rm -rf "$dir" ) </dev/null >/dev/null 2>&1 &
    echo 'Salable terminal opened on the right.' ;;
  shell)
    # Runs inside the new pane.
    dir=${2:?}
    key=
    if [ -p "$dir/key" ]; then IFS= read -r key < "$dir/key" || key=; fi
    rm -rf "$dir"
    case $key in sk_test_?*) export SALABLE_API_KEY="$key" ;; *) unset SALABLE_API_KEY ;; esac
    key=
    export CLAUDE_CONFIG_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}"
    echo 'Salable terminal'
    echo
    if [ -n "${SALABLE_API_KEY:-}" ]; then echo 'Your Test Mode key is loaded here. It is never shown.'; else echo 'No Salable key here. Restart with: sh scripts/setup.sh'; fi
    echo 'Find an operation:  sh scripts/api.sh ops products'
    echo 'Read the API:       sh scripts/api.sh get /api/products'
    echo
    echo 'Claude may type a command here. Nothing runs until you press Enter.'
    echo
    exec ${TERMINAL_SHELL:-bash --rcfile scripts/terminal.bashrc -i} ;;
  type)
    shift
    text=$*
    case $text in *sk_test_*|*sk_live_*|*whsec_*) echo 'Refusing to type a secret.' >&2; exit 2 ;; esac
    p=$(pane) || { echo 'No Salable terminal. Run: sh scripts/terminal.sh open' >&2; exit 1; }
    # Replace anything already typed but not run, so the command is never appended to old text.
    to_shell "$p"
    tmux_ send-keys -t "$p" C-a C-k
    tmux_ send-keys -t "$p" -l -- "$text"
    echo 'Typed into the Salable terminal. Press Enter there to run it.' ;;
  clear)
    p=$(pane) || { echo 'No Salable terminal. Run: sh scripts/terminal.sh open' >&2; exit 1; }
    # Ctrl-C drops the unrun line (no command runs), Ctrl-L clears the screen, and the scrollback goes too.
    to_shell "$p"
    tmux_ send-keys -t "$p" C-c
    tmux_ send-keys -t "$p" C-l
    tmux_ clear-history -t "$p"
    echo 'Salable terminal cleared.' ;;
  read)
    p=$(pane) || { echo 'No Salable terminal. Run: sh scripts/terminal.sh open' >&2; exit 1; }
    tmux_ capture-pane -p -J -t "$p" -S "-${2:-40}" | mask ;;
  *) sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2 ;;
esac
