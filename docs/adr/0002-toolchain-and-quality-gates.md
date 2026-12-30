# ADR-0002: Toolchain and quality gates (oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright)

- **Status:** Accepted. The "Tests" section is superseded by [ADR-0007](0007-testing-strategy-testing-trophy.md). Git hooks amended 2026-12-13, fallow added as a local report 2026-12-25, page weight limits 2026-12-30 (see the amendments).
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
- **Pre-commit:** lint-staged runs `oxlint --fix` and `oxfmt` on staged files only. Extended by the 2026-12-13 amendment.
- **PR size:**
  - A `pnpm pr-size` script plus a GitHub Actions check that fails over 200 changed lines, additions + deletions (reusing `scripts/pr-size.sh` from my setup).
  - Excluded from the count: tests, Markdown, YAML, lock files, `docs/`, generated and vendored files (including shadcn CLI output per ADR-0001).
  - The `size/override` label bypasses the check.
- **Tests:** superseded by [ADR-0007](0007-testing-strategy-testing-trophy.md) (Testing Trophy: static → a few unit and property tests → mostly integration through Storybook and route handlers → a thin Playwright e2e layer, no visual snapshots).
- **CI (GitHub Actions, on PR):**
  1. parallel: commitlint, pr-size, `oxfmt --check`, `oxlint`, `tsc --noEmit`, Vitest;
  2. Next build;
  3. Playwright against the build, uploading traces on failure;
  4. Lighthouse CI budgets. Replaced for page weight by the 2026-12-30 amendment.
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

## Amendment (2026-12-13): more checks in the git hooks

**Context.** Typecheck, knip and tests ran in CI only, so their failures showed up minutes after a push. TS 7 typechecks this repo in about 1.3 s, which makes it cheap enough for every commit. The repo is public, and more API keys are coming (Neon, Voyage, AI Gateway: ADR-0010, ADR-0012).

**Decision.**

- **Pre-commit** (`.husky/pre-commit`):
  1. **gitleaks** `git --pre-commit --staged --redact` scans the staged diff for secrets. We chose it over secretlint: it ships a much larger rule set (with entropy checks for generic keys) and can also scan the whole git history (201 commits were clean on 2026-12-13).
  2. **lint-staged** with `--concurrent false`, so its groups run one after another in config order, and checks read files only after the fixers are done (`pnpm content` and typecheck both write `.content-collections/`):
     - JS/TS (`js, jsx, mjs, cjs, ts, tsx, mts, cts`; `.mjs` was skipped before): `oxlint --fix`, `oxfmt`, `pnpm typecheck` (once, whole project), `vitest related --run --project unit` (only the unit tests that import staged files; the Storybook project starts Chromium).
     - Other files: `oxfmt`.
     - `content/**`: `pnpm content`, which fails when frontmatter doesn't match the schema.
     - `.github/workflows/*`: **actionlint**. Workflows and `.github/dependabot.yml`: **zizmor** `--offline` (security audit; it rejects other YAML, such as issue templates).
- **Pre-push** (`.husky/pre-push`): `pnpm knip` and `pnpm test` (whole project, about 9 s). knip stays out of pre-commit because work-in-progress commits often have exports that aren't used yet.
- **CI** (`.github/workflows/security.yml`, on every PR and push to `master`): actionlint and zizmor with online audits (impostor commits, known-vulnerable actions). zizmor runs through `pipx`, not `zizmor-action`, because the repo allows only GitHub-owned and verified actions. The hooks can be skipped, so CI is the gate that counts.
- **Secrets have two layers.** Locally, the gitleaks hook stops a secret before it leaves the machine. That's the layer that matters on a public repo, because a secret pushed to a PR is already exposed and has to be rotated. On the server, GitHub push protection blocks known provider keys at push time, and **GitGuardian Security Checks** (a GitHub App) scans every PR commit as a required check in the `master` ruleset. A gitleaks CI job would duplicate GitGuardian, so there isn't one.
- **Workflow hardening**, so zizmor passes: every action is pinned to a commit SHA with a version comment (Dependabot's `github-actions` updates keep bumping both), `actions/checkout` runs with `persist-credentials: false`, and Dependabot has a 7-day `cooldown`.
- **actionlint and zizmor do different jobs.** actionlint checks workflow syntax and correctness (expressions, action inputs, and the shell in `run:` steps through shellcheck, which CI runners have). zizmor audits CI/CD configuration for security vulnerabilities (unpinned actions, template injection, persisted credentials, risky triggers).
- gitleaks and actionlint run through `go run <module>@<version>`, and zizmor through `uvx zizmor@<version>`. The versions are pinned in the hook files, and nothing is installed globally or added to `package.json`.

**Consequences.**

- A clean commit takes about 4 s (it was under 1 s). Push takes about 10 s.
- Committing locally now needs Go (already used by ADR-0013) and uv. The first run of each tool downloads it.
- The pinned versions of gitleaks, actionlint and zizmor (in the hooks; actionlint and zizmor also in `security.yml`) need bumping by hand. Dependabot doesn't see them. Moving them to `tool` directives in ADR-0013's `tools/go/go.mod` would fix that for the Go tools.
- Dependabot version updates arrive 7 days after a release. Security updates are not delayed.
- lint-staged doesn't pass deleted files, so a commit that only deletes a JS/TS file skips typecheck. CI catches the broken imports.
- `HUSKY=0` or `git commit -n` still skips the hooks. CI runs the workflow scans again, and GitGuardian covers secrets.

## Amendment (2026-12-25): fallow as a local report

**Context.** The fallow VS Code extension reports things no gate covers: duplicate code, complexity, security candidates and styling drift. Without a config, most of its findings here were false alarms: 140 unresolved imports came from the design canvas HTML, and most clone groups from the design CSS export.

**Decision.** Use fallow as a local report, not a gate. It isn't in `package.json`, the hooks or CI, and knip stays the dead-code gate. `.fallowrc.json` holds the reviewed exceptions. JSON has no comments, so the reasons are here:

| Setting                                         | Why                                                                                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `ignorePatterns`                                | `docs/`, `content/`, `plans/` and `.claude/` aren't app source. content-collections loads `content/`, which fallow can't follow |
| `ignoreDependencies: shadcn`                    | Only a build-time CSS `@import` in `design-system.css`, so it stays a dev dependency                                            |
| `ignoredClones`                                 | One small clone where sharing the code would cost more than it saves                                                            |
| `tailwindIgnorePatterns: grid-cols-[…]`         | Grid tracks have no design token                                                                                                |
| `high-crap-score: off`                          | CRAP needs a coverage file. Without one, fallow guesses. The cyclomatic and cognitive limits stay on                            |
| `security-sinks: off` for `agent-view.utils.ts` | The `fetch` runs in the browser on the current page's path, so it isn't server-side request forgery                             |
| `css-dead-surface: off` for `design-system.css` | It mirrors the GV System export, including tokens and classes no page uses yet                                                  |

**Consequences.**

- An ignored clone is reported again when its code or its number of copies changes.
- Complex code without tests isn't flagged. Turn `high-crap-score` back on if the repo starts to generate a coverage file.
- fallow won't say when `shadcn` becomes unused.
- A new exception needs a row in this table.

## Amendment (2026-12-30): page weight limits in e2e

**Context.** The live Home weighed 586 KB on a phone, 378 KB of it JavaScript, and no check would have noticed it growing.

**Decision.** `e2e/web-vitals.spec.ts` loads every page in the sitemap at 390px against the production build. It fails when a page downloads more than `MAX_SCRIPT_KB` of JavaScript or `MAX_PAGE_KB` in total (`e2e/vitals.ts`).

- JavaScript: 315 KB, the 0.3 MiB that [Alex Russell's 2026 budget](https://infrequently.org/2025/11/performance-inequality-gap-2026/) allows for a 3-second load on a mid-range phone (Galaxy A24, 9 Mbps), when scripts are 15% of the page. The source rounds it, so read it as "about 315".
- Total: 5% above the heaviest page, only to catch regressions. That budget would allow about 2,100 KB. A PR that makes pages lighter lowers this limit.
- A PR that raises either limit says why.
- The failure lists the largest scripts and points to convention C13 (lazy loading).
- It runs in the required `Build` check, so there is no new job and no new dependency. `size-limit` was not chosen: it measures built files, so it misses what a page really loads, such as route prefetches.

**Consequences.**

- The numbers don't match the live site exactly. `next start` compresses with gzip and the live site mostly with Brotli, and the test leaves out what PostHog loads through `/ingest`.
- The PostHog SDK counts only when the build has a key, as in CI.
- Only the first load counts: files that load on scroll or on a click are left out.
- Files from another domain can count as 0 KB, because the browser hides their size. The site loads none today.
