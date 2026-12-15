#!/bin/sh
# Codespaces port visibility for the Use Salable lessons.
#   sh scripts/port.sh status          list forwarded ports and who can open them
#   sh scripts/port.sh url PORT        print the browser address of PORT
#   sh scripts/port.sh public 4319     make the webhook receiver public (asks first)
#   sh scripts/port.sh private PORT    make PORT private again
#   sh scripts/port.sh warn            say so if any port is public
set -eu
if [ "${CODESPACES:-}" != true ] || [ -z "${CODESPACE_NAME:-}" ]; then
  [ "${1:-}" = warn ] && exit 0
  echo 'Port visibility applies only inside GitHub Codespaces.' >&2
  exit 1
fi
url() { echo "https://$CODESPACE_NAME-$1.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"; }
ports() { gh codespace ports -c "$CODESPACE_NAME" --json sourcePort,visibility -q '.[] | "\(.sourcePort) \(.visibility)"'; }
case ${1:-} in
  status) ports ;;
  url) url "${2:?Give a port}" ;;
  public)
    [ "${2:-}" = 4319 ] || { echo 'Only the webhook receiver on port 4319 is made public in these lessons.' >&2; exit 2; }
    echo "This lets anyone on the internet send requests to $(url 4319)."
    echo 'Only the webhook receiver listens there. It accepts nothing but signed POSTs to /webhooks/salable.'
    if [ "${3:-}" != --yes ]; then
      [ -t 0 ] || { echo 'Run this in your practice pane so you can confirm it.' >&2; exit 1; }
      printf 'Make port 4319 public? [y/N] '
      IFS= read -r answer || answer=
      case $answer in [Yy]*) ;; *) echo 'Left private.'; exit 1 ;; esac
    fi
    gh codespace ports visibility 4319:public -c "$CODESPACE_NAME" >/dev/null
    echo "Public: $(url 4319)/webhooks/salable"
    echo 'Make it private again with: sh scripts/port.sh private 4319' ;;
  private)
    gh codespace ports visibility "${2:?Give a port}:private" -c "$CODESPACE_NAME" >/dev/null
    echo "Port $2 is private." ;;
  warn)
    open=$(ports 2>/dev/null | awk '$2 == "public" { printf "%s ", $1 }') || open=
    [ -z "$open" ] || echo "Warning: port ${open% } is public, so anyone with the address can reach it. Run: sh scripts/port.sh private ${open%% *}" ;;
  *) sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2 ;;
esac
