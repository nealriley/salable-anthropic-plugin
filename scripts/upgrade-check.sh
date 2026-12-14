#!/bin/sh
# Rehearse updating one local plugin, not a hosted Git upgrade.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/catalog" "$tmp/home/.claude"
cp -R .claude-plugin plugins README.md "$tmp/catalog/"
cd "$tmp"
export HOME="$tmp/home" CLAUDE_CONFIG_DIR="$tmp/home/.claude"
export DISABLE_AUTOUPDATER=1 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY ANTHROPIC_API_KEY CLAUDE_CODE_OAUTH_TOKEN
pkg=salable@salable-lessons
manifest=catalog/plugins/salable/.claude-plugin/plugin.json
cp "$manifest" candidate.json
node --input-type=module - "$manifest" <<'NODE'
import { readFileSync, writeFileSync } from 'node:fs'
const file = process.argv[2]
const candidate = JSON.parse(readFileSync(file))
writeFileSync(file,JSON.stringify({...candidate,version:'0.0.1'}))
NODE
claude plugin marketplace add "$tmp/catalog"
claude plugin install "$pkg"
claude plugin details "$pkg" | grep -F 'salable 0.0.1'
cp candidate.json "$manifest"
claude plugin marketplace update salable-lessons
claude plugin update "$pkg"
version=$(node -p 'require("./candidate.json").version')
claude plugin details "$pkg" | grep -F "salable $version"
