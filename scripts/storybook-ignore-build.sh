#!/usr/bin/env bash
# Vercel Ignored Build Step for Storybook: exit 1 (build) if its inputs changed, else exit 0.
set -u

base="${VERCEL_GIT_PREVIOUS_SHA:-}"

# A branch's first deployment has no base, and Vercel clones only the last 10 commits: build.
if [ -z "$base" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  exit 1
fi

git diff --quiet "$base" HEAD -- \
  .storybook stories app src \
  package.json pnpm-lock.yaml pnpm-workspace.yaml next.config.ts postcss.config.mjs tsconfig.json
