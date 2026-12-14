#!/bin/sh
# Use a temporary profile and a copy of the package. No model request.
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
claude --version
claude plugin validate --strict --json ./catalog >/dev/null
claude plugin validate --strict --json ./catalog/plugins/salable >/dev/null
claude plugin marketplace add "$tmp/catalog"
claude plugin install salable@salable-lessons
claude plugin marketplace update salable-lessons
claude plugin update salable@salable-lessons
claude plugin list --json | node --input-type=module -e '
import {readFileSync as read,readdirSync} from "node:fs"
import assert from "node:assert/strict"
const expected="catalog/plugins/salable"
const plugins=JSON.parse(read(0,"utf8"))
const matches=plugins.filter(p=>p.id==="salable@salable-lessons")
assert.equal(matches.length,1)
const [p]=matches
assert.equal(p.enabled,true)
assert.equal(p.version,JSON.parse(read(expected+"/.claude-plugin/plugin.json")).version)
for(const file of readdirSync(expected,{recursive:true,withFileTypes:true})){
  if(!file.isFile())continue
  const source=file.parentPath+"/"+file.name
  assert.deepEqual(read(source),read(p.installPath+source.slice(expected.length)),source)
}
console.log("Verified package files",p.id,p.version)
'
claude plugin details salable@salable-lessons
