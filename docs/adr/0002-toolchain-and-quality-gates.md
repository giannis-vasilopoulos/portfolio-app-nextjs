# ADR-0002: Toolchain and quality gates (oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright)

- **Status:** Accepted. The "Tests" section is superseded by [ADR-0007](0007-testing-strategy-testing-trophy.md).
- **Date:** 2026-11-26
- **Related:** [ADR-0001](0001-ui-component-strategy.md), [docs/redesign/README.md](../redesign/README.md)

## Context

The repo currently has:

- **ESLint 9** (`eslint-config-next` core-web-vitals + typescript), plus unused devDependencies: `@typescript-eslint/*`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, `eslint-config-prettier`.
- **Prettier** with `prettier-plugin-tailwindcss`.
- **husky + lint-staged**, which run both on commit.
- **No CI checks.** `.github/` holds only Dependabot. No tests, no commit convention, and no enforcement of the PR-size rule (≤200 changed lines).

The redesign adds AI features (chat route handlers, JD analysis, an MCP server) and a lot of agent-written code. Agent output needs the same fast, objective gates as human code, and the portfolio's `/workflow` page will present these gates as part of the engineering story.

Requirements:

- fast enough for pre-commit on every change;
- Next.js, React hooks, a11y and import rules;
- Tailwind class sorting (including inside `cn()`);
- type-aware TS rules;
- tests at unit and e2e level;
- automated PR-size and commit-message checks.

### Options considered

| Area       | Option          | Notes                                                                                                                                                                                                                                                                                                    |
| ---------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint       | ESLint 9 (keep) | Largest plugin ecosystem, but slow and with heavy dependencies.                                                                                                                                                                                                                                          |
| Lint       | **oxlint**      | Rust and much faster. React (incl. hooks), nextjs, jsx-a11y, import, typescript, vitest and react-perf rules are native. Type-aware rules come via `oxlint-tsgolint` (built on the TypeScript native port). `@oxlint/migrate` converts the existing flat config. JS plugins can fill gaps but are alpha. |
| Lint       | Biome           | Covers lint and format in one tool, but has weaker Next.js and a11y coverage than oxlint, and no Prettier-compatible Tailwind sorting parity.                                                                                                                                                            |
| Format     | Prettier (keep) | The reference implementation, but slower and needs a plugin for Tailwind.                                                                                                                                                                                                                                |
| Format     | **oxfmt**       | Prettier-compatible output. `oxfmt --migrate prettier` converts `.prettierrc` and its Tailwind plugin options. `sortTailwindcss` is built in (same algorithm as `prettier-plugin-tailwindcss`), and `sortImports` and `sortPackageJson` are also built in.                                               |
| Unit tests | Jest            | Slower ESM and TS setup than the alternative.                                                                                                                                                                                                                                                            |
| Unit tests | **Vitest**      | Native ESM/TS, fast, works well with React Testing Library. Oxlint has a vitest plugin.                                                                                                                                                                                                                  |
| E2E        | **Playwright**  | Cross-browser runs, visual snapshots, `@axe-core/playwright` for a11y, and traces in CI.                                                                                                                                                                                                                 |

## Decision

- **Lint:**
  - Replace ESLint with **oxlint**, configured in `.oxlintrc.json` via `@oxlint/migrate --type-aware`.
  - Plugins: `react`, `typescript`, `nextjs`, `jsx-a11y`, `import`, `vitest`, `react-perf`, `unicorn`, `promise`.
  - Turn on type-aware rules with `oxlint-tsgolint`, and treat warnings as errors in CI.
- **Format:**
  - Replace Prettier with **oxfmt**, generated with `oxfmt --migrate prettier` so the current style is preserved.
  - Enable `sortTailwindcss` with `stylesheet` pointing at the Tailwind entry CSS and `functions: ["cn", "clsx", "cva"]`.
- **Commits:** **commitlint** with `@commitlint/config-conventional`, run in a husky `commit-msg` hook and on PR titles and commits in CI.
- **Pre-commit:** lint-staged runs `oxlint --fix` and `oxfmt` on staged files only.
- **PR size:**
  - A `pnpm pr-size` script plus a GitHub Actions check that fails over 200 changed lines, additions + deletions (reusing `scripts/pr-size.sh` from my setup).
  - Excluded from the count: tests, Markdown, YAML, lock files, `docs/`, generated and vendored files (including shadcn CLI output per ADR-0001).
  - The `size/override` label bypasses the check.
- **Tests:** superseded by [ADR-0007](0007-testing-strategy-testing-trophy.md) (Testing Trophy: static → a few unit and property tests → mostly integration through Storybook and route handlers → a thin Playwright e2e layer, no visual snapshots).
- **CI (GitHub Actions, on PR):**
  1. parallel: commitlint, pr-size, `oxfmt --check`, `oxlint`, `tsc --noEmit`, Vitest;
  2. Next build;
  3. Playwright against the build, uploading traces on failure;
  4. Lighthouse CI budgets.
- **Remove:** `eslint`, `eslint-config-next`, `eslint-config-prettier`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, `@typescript-eslint/*`, `prettier`, `prettier-plugin-tailwindcss`, `eslint.config.mjs`, `.prettierrc` and `.prettierignore`.

## Consequences

**Positive**

- Lint and format run in milliseconds, so pre-commit stays instant even with type-aware rules.
- Fewer devDependencies and config files. Tailwind, import and package.json sorting are built in.
- Objective gates for agent-written code: every PR is linted, formatted, typed, tested, conventionally committed and kept to a reviewable size.
- The gates appear on the `/workflow` page and in the "under the hood" HUD as part of the portfolio story.

**Negative / risks**

- **Rule parity:**
  - Some `eslint-config-next` or typescript-eslint rules may have no oxlint equivalent yet. `@oxlint/migrate` reports the unsupported ones.
  - _Mitigation:_ review that list, use a JS plugin with an alias only if a gap matters, and accept minor gaps otherwise.
- **Type-aware maturity:** type-aware linting depends on `oxlint-tsgolint` and the TypeScript native port, which is newer than typescript-eslint.
  - _Mitigation:_ if it is unstable, temporarily drop `--type-aware` in pre-commit and keep it in CI only.
- **Formatter diffs:** oxfmt output may differ slightly from Prettier on edge cases.
  - _Mitigation:_ land the reformat as one mechanical PR (exempt from review depth, labelled `size/override`) and add its commit to `.git-blame-ignore-revs`.
- **Editor setup:** the VS Code ESLint and Prettier extensions must be swapped for the Oxc extension. Update `.vscode/settings.json` accordingly.
- **Visual snapshot churn:** Playwright snapshots will change often during the redesign.
  - _Mitigation:_ keep snapshots to a few key pages and update them in the same PR as the change.

**Rollout (PRs of ≤200 changed lines, stacked)**

1. oxlint replaces ESLint (config migration, scripts, lint-staged, VS Code settings).
2. oxfmt replaces Prettier (config migration), then a separate mechanical reformat PR plus `.git-blame-ignore-revs`.
3. commitlint (`commit-msg` hook).
4. CI workflow: lint, format check, typecheck, commitlint, pr-size.
5. Vitest setup and first tests, added to CI.
6. Playwright setup with axe and the first e2e test, added to CI.
