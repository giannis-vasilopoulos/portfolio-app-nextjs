@AGENTS.md

## Commands

```bash
pnpm dev            # dev server (localhost:3000)
pnpm build          # production build; fetches from Contentful, needs .env.local
pnpm lint           # oxlint --deny-warnings (type-aware)
pnpm lint:fix
pnpm format         # oxfmt
pnpm format:check
pnpm typecheck      # next typegen && tsc --noEmit
pnpm graph          # refresh graphify-out/ after code changes
bash ~/.claude/scripts/pr-size.sh origin/master   # counted PR size (limit 200)
```

Copy `.env.local.example` to `.env.local` and fill in real Contentful credentials before `dev` or `build`.

## Stack today

- Next.js 16 **Pages Router** (`pages/`), React 19, TypeScript 7 + legacy JS.
- Bootstrap / react-bootstrap and Emotion for UI; Contentful for content (`src/lib/contentful.js`).
- Imports resolve through `tsconfig` `paths` (`components/*`, `layouts/*`, `lib/*`, … → `src/*`), not `baseUrl`.
- `proxy.ts` serves markdown to `Accept: text/markdown` clients; `pages/api/mcp.ts` is an MCP stub.

## Redesign direction

The site is moving to App Router + Tailwind v4 + shadcn/ui on Base UI. Read before touching UI or tooling:

- [docs/redesign/README.md](docs/redesign/README.md): audit, features, design brief
- [ADR-0001](docs/adr/0001-ui-component-strategy.md): UI components (shadcn on Base UI + custom signature components)
- [ADR-0002](docs/adr/0002-toolchain-and-quality-gates.md): oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright
- [ADR-0003](docs/adr/0003-graphify-knowledge-graph.md): committed knowledge graph
- [docs/redesign/dependencies.md](docs/redesign/dependencies.md): which deps the redesign removes

Don't add new code to the legacy Pages Router stack (Bootstrap, Emotion, `react-scroll`, `facepaint`, `prop-types`) beyond minimal fixes; it gets deleted.

## Conventions

- **Conventional Commits**, enforced by commitlint on commits (husky) and on PR titles (CI).
- **PRs ≤ 200 counted lines** (tests, Markdown, YAML, lock files, `docs/`, `graphify-out/` excluded). Plan splits with `/split-prs`. An unsplittable PR (generated code, pure moves) needs the `size/override` label, which the owner adds.
- CI on every PR: format:check, lint, typecheck, build, PR size, commitlint.
- Architecture decisions go in `docs/adr/NNNN-short-title.md` (Status, Context, Decision, Consequences).
