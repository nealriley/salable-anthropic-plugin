#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export CLAUDE_CONFIG_DIR="$HOME/.claude-salable-lessons"
export ENABLE_CLAUDEAI_MCP_SERVERS=false
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY
fail() { echo "Salable setup stopped. $1" >&2; exit 1; }
for file in "$HOME/.claude.json" "$CLAUDE_CONFIG_DIR/.claude.json" .mcp.json; do
  [ -f "$file" ] || continue
  jq -e '[.. | objects | .mcpServers? // {} | to_entries[] |
    select(.key == "salable" or (.value.url? // "" | contains("salable.app/api/mcp")))] | length == 0' "$file" >/dev/null ||
    fail 'Check for a separately configured Salable MCP server.'
done
markets=$(claude plugin marketplace list --json)
path=$(printf '%s' "$markets" | jq -r '.[] | select(.name=="salable-lessons") | .path // "conflict"')
case "$path" in
  '') claude plugin marketplace add "$PWD" ;;
  "$PWD") ;;
  *) fail 'The marketplace already points to another checkout.' ;;
esac
inventory() { claude plugin list --json; }
plugins=$(inventory)
printf '%s' "$plugins" | jq -e 'all(.[]; .enabled != true or .id=="salable@salable-lessons" or (.id|endswith("@builtin")))' >/dev/null ||
  fail 'Check unexpected plugins in the dedicated profile.'
if printf '%s' "$plugins" | jq -e 'all(.[]; .id!="salable@salable-lessons")' >/dev/null; then
  claude plugin install salable@salable-lessons
fi
plugins=$(inventory)
printf '%s' "$plugins" | jq -e --arg path "$PWD/plugins/salable" \
  '[.[] | select(.id=="salable@salable-lessons" and .enabled and .readFromFolder==$path)] | length==1' >/dev/null ||
  fail 'Check the plugin version, source and enabled state.'
echo 'Local Salable plugin ready.'
