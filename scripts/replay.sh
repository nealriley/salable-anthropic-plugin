#!/bin/sh
# Run from a full clone. Review any unfamiliar history before running its tests.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY ANTHROPIC_API_KEY CLAUDE_CODE_OAUTH_TOKEN
export HOME="$tmp/home" CLAUDE_CONFIG_DIR="$tmp/home/.claude"
export DISABLE_AUTOUPDATER=1 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
mkdir -p "$CLAUDE_CONFIG_DIR"
i=1
while [ "$i" -le "${1:-43}" ]; do
  tag=$(printf 'lesson-%02d' "$i")
  revision=$(git rev-parse "$tag^{commit}")
  if [ "$i" -eq 39 ]; then
    # Four follow-up commits verified the paid journey before Codespaces.
    git merge-base --is-ancestor "$previous" "$revision"
    test "$(git rev-parse "$revision^")" = "$(git rev-parse '9b29632^{commit}')"
  elif [ "$i" -gt 1 ]; then
    test "$(git rev-parse "$revision^")" = "$previous"
  fi
  previous=$revision
  dest="$tmp/$tag"
  mkdir "$dest"
  git archive --format=tar "$tag" > "$tmp/current.tar"
  tar -xf "$tmp/current.tar" -C "$dest"
  (
    cd "$dest"
    test "$(find docs/lessons -name '*.md' | wc -l | tr -d ' ')" = "$i"
    grep -q "$tag" README.md
    if [ -f scripts/check.sh ]; then
      sh scripts/check.sh > "$tmp/check"
    else
      if [ -f scripts/install-check.sh ]; then
        sh scripts/install-check.sh > "$tmp/check"
      elif [ -d plugins/salable ]; then
        claude plugin validate --strict --json plugins/salable > "$tmp/check"
      fi
      if [ -d tests ]; then node --test tests/*.test.mjs > "$tmp/tests"; fi
    fi
    if [ -f scripts/upgrade-check.sh ]; then sh scripts/upgrade-check.sh > "$tmp/upgrade"; fi
    echo "$tag $revision OK"
  )
  i=$((i+1))
done
