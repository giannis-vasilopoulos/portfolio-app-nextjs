---
name: conventions-scan
description: Check TS/React code against the repo's code conventions (`.claude/rules/conventions.md`) — runs the repo's oxlint, the user-scope verb-prefix lint (A1), mechanical C9/D1 checks, then reviews the remaining rules by reading the code. Use for /conventions-scan, "scan for conventions", "does this follow our conventions", after a rebase pulls in new code, or before opening a PR. Read-only; reports, never edits. Args - none (branch diff), `--base <ref>`, `--all [dir]` (one directory), or file paths.
context: fork
agent: checker
---

# /conventions-scan

Adopted from the owner's dotclaude `skills/conventions-scan`; `scripts/scan.sh` is verbatim.

Read-only. Never edit, commit or fix from this skill; the user picks what to fix.

## 1. Find the conventions

Use `.claude/rules/conventions.md` (synced from dotclaude, with this repo's exceptions inline).

Each entry has an ID (`A1`, `B8`, …). Entries whose _why_ line says `enforced by oxlint` are covered
by the repo lint in step 2; everything else needs step 3, B6 included (`erasableSyntaxOnly` isn't
on here).

## 2. Run the mechanical checks

From the repo root, passing the user's args through:

```sh
bash .claude/skills/conventions-scan/scripts/scan.sh [--base <ref> | --all [dir] | files…]
```

Default target: `.ts`/`.tsx` added or modified vs the merge-base with `origin/HEAD`, plus untracked
files; tests, `src/test/`, `e2e/`, `*.d.ts`, `*.gen.ts` skipped. Sections: repo lint, A1 (verb-prefix
plugin in `~/.claude/lint`, from dotclaude's `install.sh`; skipped when missing, then check A1 by
reading; drop rows for the Next.js names A1 exempts, such as `proxy`, `robots`, `sitemap`),
C9 (`? … : null` in JSX), D1 (no blank line before / after an `if`),
D10 (multi-line comments), B7 (mutable array types; judgment: drop the row if the array is
mutated or a library wants `T[]`), X1 (exports/types no other file uses, via `npx fallow@3.58.0`,
whole repo: knip misses types used only in signatures; drop the `export`). In diff mode each row
ends `[new]` (line added on this branch) or `[old]` (already there).

## 3. Review the rest by reading

Read the target files (diff mode: the `git diff <base>` hunks plus enough context) and check every
convention not covered in step 2 — naming (A2 booleans, A5 abbreviations, A6 file names), types
(B7 `readonly` fields on store state and shared data shapes, not props/actions; B8 cast-over-coercion, B9 forwarding takes `params` whole), React (C5 a kebab-case folder per component holding `<Component>.tsx`, imported by file path, no
`index` files or re-export barrels; exempt `src/components/ui/`, C7 hoisting, C8
memo, C10 hot state in its own leaf component), behaviour (D2–D9, D10 comment says the _why_, not
what the code says; D11 braces dropped on a one-line body, `return a === b` over if/true/false),
and any other section the file has. Use the ❌/✅ pair in each entry as the test; don't invent rules that aren't
in the file. A1 names the plugin accepts but that still read as nouns (`filterRules`) are worth a
row, marked as judgment.

## 4. Report

Group by convention ID, most impactful first. One line per finding:

`ID file:line — what's wrong → proposed fix [new|old]`

- In diff mode lead with `[new]` rows; summarise `[old]` rows as a count per ID unless the change
  touched that function (then list them — the conventions say to convert old code a change touches).
- A rule violated widely in old code (e.g. 50+ D1 rows repo-wide) → one line saying so and that a
  one-off fix would be inconsistent; don't list them.
- End with: rows lint already fails on (blocking for CI), and a line of what you didn't check.

No edits. Offer to apply a chosen subset.
