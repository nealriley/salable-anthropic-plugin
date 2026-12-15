#!/bin/sh
# Choose the Salable Test Mode key for this session without echoing it.
# Tries SALABLE_TEST_API_KEY, then SALABLE_API_KEY after confirmation, then a hidden prompt.
# Prints only the chosen key on stdout, or nothing for design only. Messages go to stderr.
# A key without the sk_test_ prefix is never sent anywhere. Without a terminal nothing is confirmed.
set -eu
set +x
cd "$(dirname "$0")/.."
supplied_test=${SALABLE_TEST_API_KEY:-}
supplied=${SALABLE_API_KEY:-}
unset SALABLE_TEST_API_KEY SALABLE_API_KEY SALABLE_PROD_API_KEY
say() { echo "$*" >&2; }

# confirm QUESTION DEFAULT: ask on the terminal. Without one, the answer is no.
confirm() {
  [ -t 0 ] || return 1
  printf '%s ' "$1" >&2
  IFS= read -r answer || answer=
  case ${answer:-$2} in [Yy]*) return 0 ;; *) return 1 ;; esac
}

# check LABEL KEY: 0 connected, 1 not used, 3 discovery could not finish.
check() {
  case "$2" in
    sk_test_?*) ;;
    *) say "$1 is not a Salable Test Mode key (sk_test_). It was not used."; return 1 ;;
  esac
  say "Checking $1 against the packaged MCP connection in a disposable profile..."
  status=0
  SALABLE_API_KEY=$2 node scripts/discover.mjs >&2 || status=$?
  case $status in
    0) say "$1 connected."; return 0 ;;
    2) say "Salable did not accept $1."; return 1 ;;
  esac
  say "Could not check $1 because discovery did not finish. A Claude Code update may have changed the check."
  return 3
}

# accept LABEL KEY: use a key that connects, or one the user accepts unchecked.
accept() {
  result=0
  check "$1" "$2" || result=$?
  case $result in
    0) return 0 ;;
    3) confirm "Use $1 unchecked and confirm plugin:salable:salable in /mcp yourself? [y/N]" n ;;
    *) return 1 ;;
  esac
}

if [ -n "$supplied_test" ] && accept SALABLE_TEST_API_KEY "$supplied_test"; then
  printf '%s\n' "$supplied_test"
  exit 0
fi
# A general SALABLE_API_KEY may belong to another app's workspace, so ask first.
if [ -n "$supplied" ] && [ "$supplied" != "$supplied_test" ] &&
  confirm 'SALABLE_API_KEY is set. It may belong to another workspace. Try it for this session? [Y/n]' y &&
  accept SALABLE_API_KEY "$supplied"; then
  printf '%s\n' "$supplied"
  exit 0
fi
[ -t 0 ] || exit 0

dashboard=https://salable.app/dashboard/api-keys
say "Open $dashboard and sign in to the intended workspace."
say 'Enable Test Mode, then copy the secret key (sk_test_). Paste it only at the hidden prompt.'
if [ "${CODESPACES:-}" = true ]; then
  if [ -n "${BROWSER:-}" ] && command -v "$BROWSER" >/dev/null 2>&1; then
    "$BROWSER" "$dashboard" </dev/null >/dev/null 2>&1 &
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$dashboard" </dev/null >/dev/null 2>&1 &
  fi
fi
while :; do
  printf 'Salable Test Mode key (hidden, Enter for design only): ' >&2
  previous=$(stty -g)
  trap 'stty "$previous"' EXIT
  trap 'exit 1' INT HUP TERM
  stty -echo
  IFS= read -r secret || secret=
  stty "$previous"
  trap - EXIT INT HUP TERM
  say ''
  [ -n "$secret" ] || exit 0
  if accept 'The key you entered' "$secret"; then
    printf '%s\n' "$secret"
    exit 0
  fi
  say 'Try again, or press Enter for design only.'
done
