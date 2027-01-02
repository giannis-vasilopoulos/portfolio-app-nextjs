@AGENTS.md

## Commands

See `scripts` in `package.json` (pnpm). Beyond those:

- `dev` and `build` need no credentials: pages read `content/` through content-collections. `.env.local.example` lists the optional env.
- PR size: `bash ~/.claude/scripts/pr-size.sh origin/master` (limit 200).
- A `next dev` started before a route was added or removed keeps stale `.next/dev/types`, so `pnpm typecheck` (and the pre-commit hook) fails: restart it. If it isn't yours to restart, run the gates in a scratch worktree.
- `pnpm e2e:browsers` builds, then runs every Playwright project against that build on port 3100, so a `next dev` on 3000 isn't in the way. Other port: `CI=1 PORT=<port> pnpm e2e` after `pnpm build`.
- `pnpm e2e:safari` (after `pnpm build`) screenshots Home, About and the case study in iOS Safari and Android Chrome into `test-results/devices/`: look at them. `step-gate.py browsers` runs it for UI steps from 20 added lines; under that, run it when the change touches drawing (borders, masks, gradients), scroll motion, sticky/fixed or viewport units (ADR-0007).
- Browser debugging and profiling: the Chrome DevTools CLI, `npx -y -p chrome-devtools-mcp@1.16.0 chrome-devtools <tool>` (no MCP server). `start --idleTimeout=10m` first and `stop` after; `performance_start_trace <pageId> --reload true --autoStop true` for lab + CrUX metrics, `lighthouse_audit <pageId> --outputDirPath <dir>` for a11y/SEO/best practices. `--help` on any tool lists its flags.

## Stack today

- Next.js 16 **App Router** (`app/`, no `pages/`), React 19, TypeScript 7.
- Tailwind v4 with GV tokens (`src/styles/design-system.css`) and shadcn/ui on Base UI. Contentful returns for Writing only (ADR-0009); no client in the repo yet.
- New content lives in `content/` via content-collections (`content-collections.ts`, generated into `.content-collections/`); `pnpm install` generates it (`postinstall`), so lint, typecheck and tests resolve `content-collections`; `pnpm content` regenerates it by hand.
- Imports resolve through `tsconfig` `paths` (`components/*`, `lib/*`, `styles/*`, … → `src/*`), not `baseUrl`.
- `proxy.ts` serves markdown to `Accept: text/markdown` clients; `app/api/mcp/route.ts` is the MCP server, its tools in `src/lib/agent/tools.ts`. Read [docs/mcp-server.md](docs/mcp-server.md) before changing it.

## Redesign direction

The site is moving to App Router + Tailwind v4 + shadcn/ui on Base UI. Read before touching UI or tooling:

- [docs/redesign/README.md](docs/redesign/README.md): audit, features, design brief
- [ADR-0001](docs/adr/0001-ui-component-strategy.md): UI components (shadcn on Base UI + custom signature components)
- [ADR-0002](docs/adr/0002-toolchain-and-quality-gates.md): oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright
- [ADR-0003](docs/adr/0003-graphify-knowledge-graph.md): graphify knowledge graph (local only)
- [ADR-0004](docs/adr/0004-content-source-mdx.md): content in MDX via content-collections
- [ADR-0009](docs/adr/0009-contentful-for-writing.md): amends 0004: Contentful stays for Writing only (runtime fetch, signed webhook → `revalidateTag`, draft preview)
- [ADR-0010](docs/adr/0010-evidence-engine-rag-over-mcp.md): amends 0006: an evidence engine, RAG over the repo's history (Postgres pgvector + full-text hybrid in SQL, Voyage via AI Gateway), served as MCP tools that Ask Giannis consumes through `@ai-sdk/mcp`
- [ADR-0011](docs/adr/0011-ai-security-and-cost-guards.md): amends 0006: AI threat model (prompt injection, denial of wallet, output handling, MCP transport), guard layers L1–L12, cost envelope (€1–2/month pay per use, free tier first; rollover breaker in code: $0.05/day, $0.50 bank, $1.50/month)
- [ADR-0012](docs/adr/0012-postgres-neon-drizzle.md): Postgres on Neon Free with Drizzle: evidence index, engineering metrics, public `/api/v1` + OpenAPI; least-privilege roles, migrations in CI only, branch per PR, PGlite tests
- [ADR-0013](docs/adr/0013-go-tooling-outside-vercel.md): Go only outside the Vercel runtime (ADR-0008's registry cap): `gv` CLI (Go MCP client) and an hourly uptime checker in GitHub Actions, in `tools/go/`
- [ADR-0014](docs/adr/0014-mcp-server-sdk-v2.md): MCP server on `@modelcontextprotocol/server` 2.x: stateless, both protocol eras, transport guards in the route
- [ADR-0015](docs/adr/0015-under-the-hood-code-view.md): "Under the hood" is a third view, Code: labels on the live page, then a workbench with source highlighted at build time; replaces the HUD
- [ADR-0016](docs/adr/0016-content-security-policy-without-nonces.md): basic Content Security Policy in `next.config.ts`, no nonces so pages stay static; a new external origin needs an addition there
- [ADR-0005](docs/adr/0005-analytics-posthog-cookieless.md): PostHog cookieless, no cookie banner; GTM and Cookiebot go
- [ADR-0006](docs/adr/0006-ai-chat-vercel-ai-sdk.md): AI features on the Vercel AI SDK + Claude, with cost and abuse guards
- [ADR-0007](docs/adr/0007-testing-strategy-testing-trophy.md): Testing Trophy: mostly integration (Storybook stories, route handlers), few unit/property tests, thin e2e, no snapshots
- [ADR-0008](docs/adr/0008-experimental-go-route-handlers.md): Go route handlers (`route.go`), superseded: exited 2026-12-09 because Vercel's per-build images hit the registry cap. Route handlers are TypeScript only
- [docs/redesign/dependencies.md](docs/redesign/dependencies.md): which deps the redesign removes
- [docs/design/](docs/design/README.md): the Claude Design canvas (direction B locked, GV System, every page at 1440/390), snapshotted from its live artifact. Read its README before building UI; refresh it with `/refresh-design`.

## React component size & splitting

TS/TSX code follows [.claude/rules/conventions.md](.claude/rules/conventions.md) (stable IDs A1–E2; oxlint enforces most of them). `/split-scan` lists refactor candidates; `/conventions-scan` checks a diff against the conventions.

Target 150–250 lines per component file (tests excluded); past 250, split _before_ adding more. Hard ceiling 300 effective lines (blank and comment lines skipped): a PostToolUse hook warns when an edit crosses it. Then stop and propose a split instead of growing the file. Split on responsibility, not line count: under ~100 lines with single-use pieces stays one file.

Each component has its own kebab-case folder holding `<Name>.tsx`, imported by that file's path (no `index` files, no re-export barrels; conventions C5). Split out as siblings of it, named for what they are (component files PascalCase, everything else kebab-case; `unicorn/filename-case` enforces it):

- **Subcomponent** (`<Part>.tsx`): a distinct UI region with its own props, a reused piece, or a JSX block of ~40+ lines / nested `.map` render.
- **Hook** (`use-<thing>.ts`): 2+ state/effect pieces forming one concern, or logic worth testing without rendering.
- **`<name>.types.ts`** (e.g. `site-header.types.ts`): types used by 2+ files or exported to consumers. Single-file props stay inline.
- **`<name>.constants.ts`**: used by 2+ files, or config blocks over ~10 lines. Small single-use constants stay at the top of the file.
- **`<name>.utils.ts`**: pure non-React functions, reused or unit-tested alone (test in `__tests__/`).
- **Styling**: Tailwind utilities with GV tokens; variants go in `cva` (as in `src/components/ui/`), class merging through `cn` from `lib/cn` (not from the package: it drops GV text sizes); after changing an `@theme` token run `pnpm cn:tables`. Inline `style` only for runtime values, set as a CSS variable that a class reads.

Never mix a split with a behaviour change in one PR.

## Conventions

- **Conventional Commits**, enforced by commitlint on commits (husky) and on PR titles (CI).
- **PRs ≤ 200 counted lines** (tests, Markdown, YAML, lock files, license files, `docs/` excluded). Plan splits with `/split-prs`. A stack holds at most 5 PRs. An unsplittable PR needs the `size/override` label, which the owner adds; `/split-prs` lists the allowed cases.
- **Comments**: one line, the why only, in every language (TS/TSX, CSS, YAML, shell); see conventions D10.
- **UI steps**: after the reviews, run `/visual-qa` (1440/390, light/dark) against the canvas before handing over; tests and reviews don't count as a visual check.
- CI on every PR: format:check, lint, typecheck, knip, unit tests (Vitest), build, e2e (Playwright + axe; page specs also in Firefox, WebKit, iPhone and Pixel), PR size, commitlint, Workflow lint (actionlint + zizmor), GitGuardian. After a production deploy, `live.yml` runs the e2e tests tagged `@live` (requests only, no `page`) on the live site, opens an issue when one fails and closes it when a later release passes.
- Git hooks (ADR-0002, amendment of 2026-12-13): pre-commit runs gitleaks, then lint-staged (oxlint/oxfmt, typecheck, related unit tests, content, actionlint + zizmor on workflows); pre-push runs knip and all tests. They need Go and uv. When a hook fails, fix the cause; don't skip it with `-n`.
- Tests (ADR-0007): Vitest tests in a `__tests__/` folder next to the code; stories in root `stories/`, mirroring the component tree; e2e in `e2e/`. Stories and axe checks in e2e wait for entry animations to end first (e.g. `opacity` is `1`): axe reads a half-faded text as a contrast failure. With a Base UI popup open, exclude `[data-base-ui-focus-guard]` in that story only, and in e2e check just the popup (`getAxeViolations(page, '[role=dialog]')`). After a tab switch, find the panel by name (`findByRole('tabpanel', { name })`): Base UI keeps the old one for a frame.
- Components (ADR-0001): `src/components/ui/` holds shadcn CLI output (`pnpm shadcn add <name>`), restyled through GV tokens with as few edits as possible; `src/components/signature/` holds only the portfolio's signature pieces (ADR-0001's list: ChatDock, JD Fit, view toggle, Code view, case-study hero, MetricStat, timeline, and their kin such as ProofStrip and StackSpecSheet), built on `@base-ui/react`. Other hand-built components go by role: `layout/` for site chrome and page structure (header, footer, `Section`), `common/` for small general-purpose pieces (`CopyField`, `AvailabilityStatus`), and a feature folder (`home/`, …) for page sections. Every component gets a story in `stories/components/…`, in the same folder.
- Architecture decisions go in `docs/adr/NNNN-short-title.md` (Status, Context, Decision, Consequences).
- A change to how we work (a stage, check, level, limit or tool) updates `content/workflow.yaml` and the README in the same PR: `/workflow` publishes it.
- React/Next code: follow the `vercel-react-best-practices` skill (vendored in `.claude/skills/`, refresh with `pnpm dlx skills update`). The ADRs and this file win where it conflicts, e.g. no new dependency (`better-all`, SWR, LRU) without an ADR.
