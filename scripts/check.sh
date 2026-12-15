#!/bin/sh
# Offline repository checks. No model session, key or cloud account required.
set -eu
cd "$(dirname "$0")/.."
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY ANTHROPIC_API_KEY CLAUDE_CODE_OAUTH_TOKEN
for file in scripts/*.sh; do sh -n "$file"; done
for file in examples/reports/*.mjs examples/reports-app/*.mjs scripts/*.mjs scripts/labs/*.mjs; do node --check "$file"; done
TEST_CLAUDE_INSTALL=1 node --test tests/*.test.mjs tests/labs/*.test.mjs
sh scripts/install-check.sh
