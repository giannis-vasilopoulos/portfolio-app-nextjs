---
name: split-scan
description: List refactor candidates in a TS/React repo — oversized components, repeated inline styles that belong in a cva variant or component, logic that should be a custom hook, shared types/constants living in .tsx files, and duplicated blocks/names/helpers/colour literals. Use for /split-scan, "what needs refactoring", "which files are too big", "find reuse candidates", "duplicate code". Saves triaged results to action-points/split-scan/ (roadmap.md + observed-issues.md + raw); never edits source. Arg - a dir (default src).
---

# /split-scan

Rules live in `CLAUDE.md` → "React component size & splitting" and `.claude/rules/conventions.md`.
Adopted from the owner's dotclaude `skills/split-scan`; `scripts/scan.sh` is verbatim.

## Run

From the repo root:

```sh
bash .claude/skills/split-scan/scripts/scan.sh [dir]   # default src
```

Skips git-ignored files (`.gitignore` + `.git/info/exclude`: plans/, graphify-out/, action-points/, …)
and `public/`, `node_modules/`, `dist/`. Outside git it falls back to `find`.

The script prints three sections (only flagged rows):

- **Split**: `HARD` >300 / `SPLIT` >250 / `watch` >200 effective lines (blank and comment lines
  skipped). Also `styles=N` (inline `style={{}}` → Tailwind classes / `cva` variant), `hooks=N` (→ `useX`), `comps=N` (→ `Part.tsx`),
  `xtype:` / `xconst:` (a type or constant exported from a `.tsx` and used elsewhere →
  `types.ts` / `constants.ts`).
- **Hooks**: `hook:effect-io` (useEffect + IO → custom/query hook), `hook:repeat` (same hook pair
  in 3+ files → shared hook). (`hook:mantine` rows only appear in repos with `@mantine/hooks`; not
  this one.)
- **Reuse**: `dup-block` (identical 6-line run in 2+ files), `dup-name` (same exported component
  name in 2+ folders), `dup-helper` (same module-level helper in 2+ files → `utils/`),
  `dup-literal` (same colour in 2+ files → GV token in `src/styles/design-system.css`).

## Report

1. Before you report a row, read the flagged lines. The script uses grep heuristics, so drop
   false positives and say why in one line (for example, "dup-block is test-id boilerplate").
   Then read the components in the scanned dir for what grep misses: the same JSX structure with
   different classes or text. Propose a shared component only at 3+ uses, or 2 that must change
   together; rule hit `near-dup`.
2. Present each surviving row as `file:line — rule hit → proposed extraction (target file)`,
   grouped by section, worst first.
3. End with a slice order:
   - pure moves first (types/constants), because moved code is cheap to review
   - then hook extractions
   - then dedupe merges, which change behaviour and need tests
   - each slice stays within the 200 counted lines PR limit (`/split-prs`)

## Save

Write the results to `action-points/split-scan/` at the repo root. Overwrite the files on each
run.

- If `action-points/` isn't git-ignored yet, add it to `.git/info/exclude`. Never add it to
  `.gitignore`.
- Each file starts with `# Title` and then `> Date: YYYY-MM-DD HH:MM`, taken from
  `date '+%Y-%m-%d %H:%M'`. Never guess the date.

| file                 | content                                                                                                                                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `split-scan.md`      | The command, the dir, the branch, `git rev-parse --short HEAD`, and a note on uncommitted changes. Then the raw script output, verbatim, in a ```text block.                                                                                                                                                  |
| `observed-issues.md` | An **Applicable** section, with one table per section (Split / Hooks / Reuse). The columns are ID, Where, Rule hit and Proposed extraction. IDs are S1…, H1… and R1…. Then a **No change needed** table of dropped rows, each with a one-line reason. Links are relative to the folder (`../../src/...#L12`). |
| `roadmap.md`         | The slice order as a table with the columns #, Slice, IDs, Kind (move/behaviour) and Notes. Notes cover the risk, review level, tests and QA rows.                                                                                                                                                            |

In chat, give a short summary: how many rows are applicable, the top 3, the paths of the three
files, and "pick a slice".

Don't edit any source file. The user picks the slices.

## Post-action check

After `/code-review`, run `bash .claude/skills/split-scan/scripts/scan.sh --files <changed
ts/tsx/css>`. It prints only the rows that name those files, plus the open IDs in
`action-points/split-scan/observed-issues.md` that they touch.

- Triage the rows as described under Report.
- **Files new in this change** (untracked or added in `git status`): fix their rows before
  reporting done. The fixes count toward the PR's 200-line limit; if it's heading over, stop and
  tell the user.
- **Files that already existed:** don't edit. Add their rows to `observed-issues.md` and
  `roadmap.md` as new IDs, creating the folder per Save if needed.
- For each ID it prints, say whether the change resolved, worsened or left it.
- When an ID is resolved, remove its row from `observed-issues.md`, mark it done in
  `roadmap.md`, and update the `> Date:`.

The same script runs as a PostToolUse hook (`scan.sh --guard`, in `.claude/settings.json`). It
warns when an edited ts/tsx file passes 300 effective lines.
