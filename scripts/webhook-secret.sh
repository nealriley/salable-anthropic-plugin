#!/bin/sh
# Save the signing secret of your Salable webhook destination, without showing it.
#   sh scripts/webhook-secret.sh          paste it at the hidden prompt
#   sh scripts/webhook-secret.sh --clear  forget it
# It is kept in a file only you can read, outside the repository. Never paste it into the chat.
set -eu
dir=${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}/lessons
file=$dir/webhook-secret
if [ "${1:-}" = --clear ]; then rm -f "$file"; echo 'Signing secret forgotten.'; exit 0; fi
[ -t 0 ] || { echo 'Run this in your practice pane so the secret stays hidden.' >&2; exit 1; }
printf 'Paste the signing secret from the Salable dashboard (it will not be shown): '
stty -echo
trap 'stty echo' EXIT
IFS= read -r secret || secret=
stty echo
echo
[ -n "$secret" ] || { echo 'Nothing saved.'; exit 1; }
mkdir -p "$dir"
umask 077
printf '%s\n' "$secret" > "$file"
secret=
echo 'Saved. The receiver reads it on the next delivery, so there is no need to restart.'
