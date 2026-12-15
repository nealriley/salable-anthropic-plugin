#!/bin/sh
# Lesson 18: download Salable's flat-rate example at a pinned commit, to read it. Nothing is installed or run.
#   sh scripts/labs/fetch-example.sh     prints the folder it is in
# The examples repository has no licence file, so it is read in your cache and never copied into this repository.
set -eu
commit=31337d150ee9fab0d7bd42fbd60b0363c3b64183
name=flat-rate-quick-start-demo
dir=${XDG_CACHE_HOME:-$HOME/.cache}/salable/examples-$(echo "$commit" | cut -c1-12)
if [ ! -f "$dir/$name/product.yaml" ]; then
  mkdir -p "$dir"
  tmp=$(mktemp)
  trap 'rm -f "$tmp"' EXIT
  curl -fsSL "${SALABLE_EXAMPLES_TARBALL:-https://codeload.github.com/Salable/examples/tar.gz/$commit}" -o "$tmp"
  tar -xzf "$tmp" -C "$dir" --strip-components=1 "examples-$commit/$name"
fi
echo "$dir/$name"
