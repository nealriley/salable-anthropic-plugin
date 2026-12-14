#!/bin/sh
# Run only reviewed cases. Uses the signed-in Claude account and model quota.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
unset SALABLE_API_KEY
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
