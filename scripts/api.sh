#!/bin/sh
# Read the Salable OpenAPI spec and make read-only REST calls from a terminal.
#   sh scripts/api.sh spec                 download the public spec (no key needed)
#   sh scripts/api.sh ops [text]           list operations, optionally filtered
#   sh scripts/api.sh show METHOD PATH     print one operation from the spec
#   sh scripts/api.sh schema NAME          print one component schema
#   sh scripts/api.sh get PATH             GET with the Test Mode key; body on stdout, status on stderr
#                                          SALABLE_SHOW_HEADERS=1 also prints the rate-limit headers
# Only GET is offered. Catalogue writes go through the plugin with an approved proposal.
set -eu
spec=${SALABLE_OPENAPI:-${XDG_CACHE_HOME:-$HOME/.cache}/salable/openapi.yaml}
usage() { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; }
need_spec() { [ -s "$spec" ] || { echo "No spec at $spec. Run: sh scripts/api.sh spec" >&2; exit 1; }; }
# Prints the lines of one operation under paths:, from its method line to the next method or path.
block() {
  awk -v m="$1:" -v p="$2:" '
    /^paths:/ { inpaths = 1; next }
    inpaths && /^[^ ]/ { exit }
    inpaths && /^  [^ ]/ { here = ($1 == p); on = 0; next }
    here && /^    [^ ]/ { on = ($1 == m) }
    on { print }' "$spec"
}
case ${1:-} in
  spec)
    mkdir -p "$(dirname "$spec")"
    curl -fsS --max-time 30 -o "$spec.tmp" https://salable.app/openapi.yaml
    head -1 "$spec.tmp" | grep -q '^openapi:' || { rm -f "$spec.tmp"; echo 'That was not an OpenAPI document.' >&2; exit 1; }
    mv "$spec.tmp" "$spec"
    echo "Saved $(sh "$0" ops | wc -l | tr -d ' ') operations to $spec" ;;
  ops)
    need_spec
    # One tab-separated row per operation: METHOD PATH TAG SUMMARY.
    awk '
      function emit() { if (method != "") printf "%s\t%s\t%s\t%s\n", toupper(method), path, tag, summary; method = "" }
      function text(s) { sub(/^[^:]*: */, "", s); sub(/^- */, "", s); gsub(/^\047|\047$/, "", s); return s }
      /^paths:/ { inpaths = 1; next }
      inpaths && /^[^ ]/ { emit(); inpaths = 0 }
      !inpaths { next }
      /^  [^ ]/ { emit(); path = $1; sub(/:$/, "", path); next }
      /^    (get|put|post|patch|delete):/ { emit(); method = $1; sub(/:$/, "", method); tag = ""; summary = ""; tags = 0; next }
      /^      tags:/ { tags = 1; next }
      tags && /^        - / { if (tag == "") { tag = $0; sub(/^ *- */, "", tag); gsub(/^\047|\047$/, "", tag) }; next }
      /^      [^ ]/ { tags = 0 }
      /^      summary:/ { summary = text($0) }
      END { emit() }' "$spec" | { if [ -n "${2:-}" ]; then grep -i -- "$2" || true; else cat; fi; } ;;
  show)
    [ $# -eq 3 ] || usage
    need_spec
    method=$(printf '%s' "$2" | tr 'A-Z' 'a-z')
    out=$(block "$method" "$3")
    [ -n "$out" ] || { echo "No $2 $3 in the spec. Try: sh scripts/api.sh ops '$3'" >&2; exit 1; }
    printf '%s\n' "$out" ;;
  schema)
    [ $# -eq 2 ] || usage
    need_spec
    out=$(awk -v s="    $2:" '
      $0 == s { on = 1; print; next }
      on && NF { match($0, /^ */); if (RLENGTH <= 4) exit }
      on { print }' "$spec")
    [ -n "$out" ] || { echo "No schema named $2" >&2; exit 1; }
    printf '%s\n' "$out" ;;
  get)
    [ $# -eq 2 ] || usage
    case $2 in /api/*) ;; *) echo 'Give a path that starts with /api/' >&2; exit 2 ;; esac
    # These return secrets or private conversations, and GET /api/signing-keys creates a key if none exists.
    case $2 in /api/api-keys*|/api/signing-keys*|/api/ai/*)
      echo 'Not from a terminal: this returns secrets or private data. Use the Salable dashboard.' >&2; exit 2 ;;
    esac
    case ${SALABLE_API_KEY:-} in
      sk_test_*) ;;
      '') echo 'No key in this terminal. Start through sh scripts/setup.sh, or use design-only lessons.' >&2; exit 1 ;;
      *) echo 'Only a Salable Test Mode key (sk_test_) is accepted here.' >&2; exit 1 ;;
    esac
    # The header travels on stdin so the key never appears in the process list or shell history.
    body=$(mktemp)
    headers=$(mktemp)
    trap 'rm -f "$body" "$headers"' EXIT
    status=$(printf 'Authorization: Bearer %s\n' "$SALABLE_API_KEY" |
      curl -sS --max-time 20 --proto =https -H @- -H 'Accept: application/json' \
        -D "$headers" -o "$body" -w '%{http_code}' "https://salable.app$2")
    cat "$body"; echo
    echo "HTTP $status" >&2
    if [ "${SALABLE_SHOW_HEADERS:-}" = 1 ]; then grep -iE '^(x-ratelimit-[a-z]+|content-type):' "$headers" | tr -d '\r' >&2; fi
    case $status in 2??) ;; *) exit 1 ;; esac ;;
  *) usage ;;
esac
