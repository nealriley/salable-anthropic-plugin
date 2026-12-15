#!/bin/sh
# Run the Reports app in the background, so the practice pane stays free.
#   sh scripts/app.sh start | stop | restart | status   the app, on port 4318
#   sh scripts/app.sh logs [N]                         its last N log lines (default 30)
#   sh scripts/app.sh users                            the accounts: ID and name, never passwords
# The app inherits this terminal's environment, including the Test Mode key when later lessons need it.
set -eu
cd "$(dirname "$0")/.."
dir=${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}/lessons
pidfile=$dir/app.pid
logfile=$dir/app.log
port=${PORT:-4318}
healthy() { curl -s --max-time 2 "http://127.0.0.1:$port/healthz" >/dev/null 2>&1; }
origin() { curl -s --max-time 2 "http://127.0.0.1:$port/healthz" | sed -n 's/.*"origin":"\([^"]*\)".*/\1/p'; }
start() {
  if healthy; then echo "Reports is already running: $(origin)"; return 0; fi
  mkdir -p "$dir"
  nohup node examples/reports-app/server.mjs >> "$logfile" 2>&1 </dev/null &
  echo $! > "$pidfile"
  i=0
  while ! healthy; do
    i=$((i + 1))
    [ $i -lt 50 ] || { echo 'Reports did not start. See: sh scripts/app.sh logs' >&2; return 1; }
    sleep 0.1
  done
  echo "Reports is running: $(origin)"
  [ "${CODESPACES:-}" = true ] && echo 'Open it from the Ports tab, or Ctrl+click the address. Keep the port private.'
  # Codespaces makes a port private again when its server restarts. Deliveries then fail until it is public.
  if curl -s --max-time 2 http://127.0.0.1:4319/healthz >/dev/null 2>&1 && [ "${CODESPACES:-}" = true ]; then
    if ! sh scripts/port.sh status 2>/dev/null | grep -q '^4319 public'; then
      echo 'The webhook receiver is running, but port 4319 is private, so Salable cannot reach it.'
      echo 'When you are ready for deliveries: sh scripts/port.sh public 4319'
    fi
  fi
  return 0
}
stop() {
  if [ -s "$pidfile" ] && kill "$(cat "$pidfile")" 2>/dev/null; then
    rm -f "$pidfile"
    i=0
    while healthy && [ $i -lt 30 ]; do i=$((i + 1)); sleep 0.1; done
    echo 'Reports stopped.'
  elif healthy; then
    echo "Something else is serving port $port. Stop it where it was started." >&2
    return 1
  else
    rm -f "$pidfile"
    echo 'Reports was not running.'
  fi
}
case ${1:-status} in
  start) start ;;
  stop) stop ;;
  restart) stop >/dev/null || true; start ;;
  status) if healthy; then echo "Running: $(origin)"; else echo 'Not running. Start it: sh scripts/app.sh start'; fi ;;
  logs) tail -n "${2:-30}" "$logfile" 2>/dev/null || echo 'No log yet.' ;;
  users)
    node -e '
      const fs = require("fs"), f = process.argv[1]
      if (!fs.existsSync(f)) { console.log("No accounts yet. Sign up in the app first."); process.exit(0) }
      for (const u of JSON.parse(fs.readFileSync(f, "utf8"))) console.log(u.id + "  " + u.name)
    ' examples/reports-app/.data/users.json ;;
  *) sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2 ;;
esac
