#!/bin/sh
# Run only reviewed cases. Uses the signed-in Claude account and model quota.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
unset SALABLE_API_KEY SALABLE_TEST_API_KEY SALABLE_PROD_API_KEY SALABLE_PLAN_ID
export ENABLE_CLAUDEAI_MCP_SERVERS=false
# Keep this wrapper offline with respect to tool servers, even when a caller adds CLI options.
validate_arguments() {
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --case|--runs|--concurrency|--max-cost-usd|--model|--judge-model)
        [ "$#" -ge 2 ] || return 1
        case "$2" in -*) return 1 ;; esac
        shift 2 ;;
      *) return 1 ;;
    esac
  done
}
validate_arguments "$@" || { echo "Use only the documented evaluation options" >&2; exit 2; }
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp -R plugins/salable "$stage/salable"
mkdir "$stage/salable/evals"
for dir in evals/*; do
  [ -d "$dir" ] && [ "$dir" != evals/results ] || continue
  cp -R "$dir" "$stage/salable/evals/"
done
mkdir -p evals/results
out=$(mktemp -d "$root/evals/results/run.XXXXXXXX")
echo "Local results in $out"
claude plugin eval "$stage/salable" --ablation with-without --no-publish --no-scaffold --mocks record --trust-plugin --output-dir "$out" "$@"
