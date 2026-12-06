@AGENTS.md

## Commands

See `scripts` in `package.json` (pnpm). Beyond those:

- `dev` and `build` fetch from Contentful: copy `.env.local.example` to `.env.local` with real credentials first.
- PR size: `bash ~/.claude/scripts/pr-size.sh origin/master` (limit 200).

## Stack today

- Next.js 16 **Pages Router** (`pages/`), React 19, TypeScript 7 + legacy JS. TS 7 is installed as `@typescript/native` (`tsc`); the `typescript` package is TS 6 (`tsc6`) because Storybook docgen needs its compiler API.
- Bootstrap / react-bootstrap and Emotion for UI; Contentful for content (`src/lib/contentful.js`).
- Imports resolve through `tsconfig` `paths` (`components/*`, `layouts/*`, `lib/*`, … → `src/*`), not `baseUrl`.
- `proxy.ts` serves markdown to `Accept: text/markdown` clients; `pages/api/mcp.ts` is an MCP stub.

## Redesign direction

The site is moving to App Router + Tailwind v4 + shadcn/ui on Base UI. Read before touching UI or tooling:

- [docs/redesign/README.md](docs/redesign/README.md): audit, features, design brief
- [ADR-0001](docs/adr/0001-ui-component-strategy.md): UI components (shadcn on Base UI + custom signature components)
- [ADR-0002](docs/adr/0002-toolchain-and-quality-gates.md): oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright
- [ADR-0003](docs/adr/0003-graphify-knowledge-graph.md): graphify knowledge graph (local only)
- [ADR-0004](docs/adr/0004-content-source-mdx.md): content in MDX via content-collections; Contentful goes
- [ADR-0005](docs/adr/0005-analytics-posthog-cookieless.md): PostHog cookieless, no cookie banner; GTM and Cookiebot go
- [ADR-0006](docs/adr/0006-ai-chat-vercel-ai-sdk.md): AI features on the Vercel AI SDK + Claude, with cost and abuse guards
- [ADR-0007](docs/adr/0007-testing-strategy-testing-trophy.md): Testing Trophy: mostly integration (Storybook stories, route handlers), few unit/property tests, thin e2e, no snapshots
- [docs/redesign/dependencies.md](docs/redesign/dependencies.md): which deps the redesign removes
- [docs/design/](docs/design/README.md): the Claude Design canvas (direction B locked, GV System, every page at 1440/390), snapshotted from its live artifact. Read its README before building UI; refresh it with `/refresh-design`.

Don't add new code to the legacy Pages Router stack (Bootstrap, Emotion, `react-scroll`, `facepaint`, `prop-types`) beyond minimal fixes; it gets deleted.

## Conventions

- **Conventional Commits**, enforced by commitlint on commits (husky) and on PR titles (CI).
- **PRs ≤ 200 counted lines** (tests, Markdown, YAML, lock files, `docs/` excluded). Plan splits with `/split-prs`. An unsplittable PR (generated code, pure moves) needs the `size/override` label, which the owner adds.
- CI on every PR: format:check, lint, typecheck, knip, unit tests (Vitest), build, e2e (Playwright + axe), PR size, commitlint.
- Tests (ADR-0007): Vitest tests in a `__tests__/` folder next to the code; stories in root `stories/`, mirroring the component tree; e2e in `e2e/`.
- Components (ADR-0001): `src/components/ui/` holds shadcn CLI output (`pnpm shadcn add <name>`), restyled through GV tokens with as few edits as possible; `src/components/signature/` holds hand-built components on `@base-ui/react`. Every component gets a story in `stories/components/…`.
- Architecture decisions go in `docs/adr/NNNN-short-title.md` (Status, Context, Decision, Consequences).
- React/Next code: follow the `vercel-react-best-practices` skill (vendored in `.claude/skills/`, refresh with `pnpm dlx skills update`). The ADRs and this file win where it conflicts, e.g. no new dependency (`better-all`, SWR, LRU) without an ADR.
