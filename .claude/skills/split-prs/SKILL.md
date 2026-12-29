---
name: split-prs
description: Plan a task or split an oversized branch into ordered PRs of at most 200 counted lines each (the "PR size" CI rule). Use for /split-prs, "split this into PRs", "this branch is too big", "plan the PRs for this phase".
argument-hint: '[base branch, default master] or [task / phase to plan]'
---

Every PR must pass the "PR size" check: at most 200 changed lines, counted by `bash ~/.claude/scripts/pr-size.sh [base]` (same exclusions as `.github/workflows/pr-size.yml`: tests, Markdown, YAML, lock files, `docs/` and skills don't count). The goal is that the owner can read and understand each PR in full.

## Mode A: planning new work (a task or redesign step)

1. List the changes the task needs, file by file, with a rough line estimate each. Double the estimate for JSX: oxfmt puts one attribute per line.
2. Group them into slices using the rules below. Each slice ≤ ~170 counted lines (headroom for review fixes).
3. Present the slice table (below) and wait for approval before writing code. Then implement one slice at a time and stop after each slice for review.

## Mode B: splitting an existing branch

1. Run `bash ~/.claude/scripts/pr-size.sh ${ARGUMENTS:-origin/master}` to see the counted size and the per-file table.
2. Read the diff (`git diff <base>` plus untracked files) and group the files into slices using the rules below. If one file alone is over 200, split it by hunks (stage parts) or, if it fits a case below, flag it for the `size/override` label.
3. Present the slice table and wait for approval. Don't touch git until approved.
4. After approval, build stacked branches without losing work:
   - First save everything on a backup branch (not a stash): `git switch -c backup/<branch>-<date>`, commit all changes including untracked files.
   - For each slice in order: branch from the previous slice (`slice 1` from base), `git checkout backup/... -- <files>` (or apply partial hunks), run `pr-size.sh <previous slice branch>` and the checks, commit.
   - Push and open PRs only when the owner says so. Each PR's base is the previous slice's branch (stacked), so CI counts only its own slice.
5. Confirm the final slice's tree equals the backup branch: `git diff backup/<branch>-<date> <last slice>` is empty.

## Slicing rules

- **Each PR is green on its own**: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm build`.
- **Order by dependency**: data/types → utilities → primitives → components → pages → deletion of legacy.
- **One concern per PR**: the title says it in one conventional-commit line.
- Tests, stories and docs ride with the code they cover (they don't count toward the limit).
- **At most 5 PRs in a stack.** More slices → start the next stack after this one merges.
- **Unsplittable changes** (cases below): their own PR, containing only that part. Mark the row `override` in the table, and tell the owner: it's over the limit by N lines, why it can't be split, and to push it with the `size/override` label. Say the same in the PR description.

### When a PR may go over the limit

Only these cases. "Too much work to split" isn't one.

- Generated or exported files: several shadcn components from the CLI, design tokens from the canvas (#154).
- One mechanical pass, such as a reformat (#143).
- Deleting code nothing uses (#223).
- A lint rule with the fixes it forces (#174).
- Pure moves or renames.

## Output

| #   | Branch | Title (conventional commit) | Files | Counted lines | Depends on |
| --- | ------ | --------------------------- | ----- | ------------- | ---------- |

Then one line per slice on how the owner can verify it (what to look at, which screen).
