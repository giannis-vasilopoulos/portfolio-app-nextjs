# Giannis Vasilopoulos — Lead Frontend Engineer · Frontend Architecture

Lead Frontend Engineer with nearly 10 years in React and Next.js. I led the frontend chapter at Vodafone and a cross-functional team at Better Collective, and now lead R&D and geospatial frontend (CesiumJS, Mapbox GL JS) at nvisionist. This repo is my portfolio site, rebuilt in public: the architecture, the decisions behind it, the quality gates around it, and the AI-assisted workflow I keep refining.

[![CV](https://img.shields.io/badge/CV-PDF-D97706)](https://giannis-vasilopoulos.com/cv.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-giannisvasilopoulos-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/giannisvasilopoulos)
[![Live site](https://img.shields.io/badge/site-giannis--vasilopoulos.com-0b0b0b)](https://giannis-vasilopoulos.com)
[![Storybook](https://img.shields.io/badge/Storybook-live-FF4785?logo=storybook&logoColor=white)](https://storybook.giannis-vasilopoulos.com)
[![CI](https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/actions/workflows/ci.yml/badge.svg)](https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7_native-3178C6?logo=typescript&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)
![Built with Claude Code](https://img.shields.io/badge/built_with-Claude_Code-D97757?logo=anthropic&logoColor=white)

> **At a glance**
>
> - **Architecture-led:** 16 [Architecture Decision Records](docs/adr/), each with the options considered, the trade-offs and the consequences. Two of them were later reversed on evidence.
> - **Incremental migration:** a strangler-fig move from Pages Router + Bootstrap + Emotion to the App Router, React Server Components, Tailwind v4 and shadcn/ui on Base UI. The home and `/about` run on the new stack, and the legacy Pages Router code and its dependencies are gone. The site stays shippable after every PR.
> - **Standards as code:** conventions, review rules and size limits are enforced by tooling and CI, not by memory.
> - **AI-enabled SDLC:** coding agents work inside the same guardrails as engineers. That harness (the rules, tools and checks around the model) is versioned and improved like any other part of the system.

---

## Engineering practices

The practices this repo runs on, and where to find them:

| Practice                       | Where                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Decisions on the record**    | [ADRs](docs/adr/) with options, trade-offs and consequences. Superseded and amended decisions stay in the log, so the reasoning survives.                                                                                                                                                                                                                   |
| **Reviewable change**          | Every PR is ≤200 changed lines and has one concern. The check runs in CI; the few allowed exceptions ([list](.claude/skills/split-prs/SKILL.md#when-a-pr-may-go-over-the-limit)) need an explicit `size/override` label.                                                                                                                                    |
| **Standards as code**          | [Conventions](.claude/rules/conventions.md) have stable IDs, and type-aware oxlint enforces most of them. Commitlint, knip and component-size hooks cover the rest.                                                                                                                                                                                         |
| **Platform thinking**          | One design-token source feeds the new App Router pages, Storybook and the `/system` page. One content source will feed every surface, both human and machine.                                                                                                                                                                                               |
| **Risk-managed modernisation** | Strangler-fig migration route by route. The legacy stack is gone, removed by a written dependency plan ([dependencies.md](docs/redesign/dependencies.md)).                                                                                                                                                                                                  |
| **Bounded experimentation**    | Go route handlers ran as an _experiment_ with explicit scope and an exit plan ([ADR-0008](docs/adr/0008-experimental-go-route-handlers.md)). When Vercel's image cap blocked every deploy, the exit plan moved the route back to TypeScript in one PR. Go now runs as tooling outside the runtime ([ADR-0013](docs/adr/0013-go-tooling-outside-vercel.md)). |
| **Developer experience**       | Rust- and Go-based tooling (oxlint, oxfmt, TypeScript 7 native) keeps feedback fast. Storybook is the component workbench, with a Design Kit panel and journey docs.                                                                                                                                                                                        |
| **Supply-chain hygiene**       | Every GitHub Action is pinned to a commit SHA, and Dependabot waits 7 days before it proposes a new release, since most compromised packages are pulled within days. Secrets are checked in three layers: gitleaks before each commit, GitHub push protection on push, and GitGuardian on every PR.                                                         |

## Target architecture

The diagram is the end state. Each bullet below is marked ✅ live, 🔄 partly live or 🔜 planned; the [Roadmap](#roadmap) has the order.

```text
                       content/ (MDX + typed data, zod-validated at build)
                                         │
                     content-collections (typed, generated)
                                         │
     ┌───────────────┬───────────────┬───┴───────────┬───────────────┬──────────────────┐
     ▼               ▼               ▼               ▼               ▼                  ▼
  RSC pages     sitemap /       llms.txt /       MCP server       WebMCP tools     Chat corpus
  (App Router)  JSON-LD         cv.md / md       (Streamable      (in-browser      (cached system
                                negotiation      HTTP)            agents)          prompt + citations)
```

- 🔄 **Single source of truth:** content will live in the repo as MDX with zod schemas, so bad content fails the build. Every surface (pages, SEO, `llms.txt`, MCP, WebMCP, the chat) will read the same generated collections, so they cannot drift ([ADR-0004](docs/adr/0004-content-source-mdx.md)). The Writing section is the exception: it stays on Contentful, fetched at runtime so posts go live without a deploy ([ADR-0009](docs/adr/0009-contentful-for-writing.md)). Live: the profile (YAML) and the first case study (MDX) in `content/`; the pages, their markdown, `llms.txt`, the sitemap and the MCP and WebMCP tools read them.
- 🔄 **Rendering:** Server Components by default, with `"use client"` only in interactive leaf components, which keeps the client bundle small. Live: every route, on the App Router.
- 🔄 **Component strategy:** shadcn/ui on Base UI for commodity primitives, re-themed through GV System tokens; signature components (ChatDock, Agent View, Code view, timeline) hand-built on `@base-ui/react`; no runtime CSS-in-JS ([ADR-0001](docs/adr/0001-ui-component-strategy.md)). Live: GV tokens, fonts, shadcn `Button`, the first signature components (ProofStrip, StackSpecSheet, Timeline); Emotion and Bootstrap are removed.
- 🔜 **AI layer:** Vercel AI SDK route handlers will call Claude: Haiku 5.5 for chat, Sonnet 5.5 for job-description analysis. Questions about me are grounded in the ~20K-token profile corpus, held in a **cached system prompt with no retrieval**; the estimate is about $0.0005 per answer, to be measured once live. Questions outside the content get a refusal. Evals with a mocked model will cover tool routing, refusals and the guards ([ADR-0006](docs/adr/0006-ai-chat-vercel-ai-sdk.md)).
- 🔜 **Evidence engine (proposed):** RAG where the corpus earns it. The repo's own history (merged PRs, review threads, ADRs, commits and source, ~90K tokens) is indexed in Postgres, with pgvector and full-text search fused in one SQL query and Voyage embeddings via AI Gateway. Answers cite the PR, commit or line. Evals will score it monthly and before each AI release: recall@k and MRR against a golden set, plus an LLM-judged faithfulness check. The engine is served as MCP tools on `/api/mcp`, and Ask Giannis consumes them through an MCP client like any other agent ([ADR-0010](docs/adr/0010-evidence-engine-rag-over-mcp.md)).
- 🔜 **AI security and cost (proposed):** a threat model covering prompt injection, denial of wallet, output handling and the MCP transport. Every threat has at least two independent guards, and none relies on the model behaving. Spend has a hard ceiling in code (at most $0.50 a day, $1.50 a month) below AI Gateway's soft budget, inside a €1–2 a month envelope ([ADR-0011](docs/adr/0011-ai-security-and-cost-guards.md)).
- 🔜 **Data and backend (proposed):** one Postgres database on Neon Free with Drizzle, with three jobs: the evidence index, engineering metrics for `/workflow` from a signed GitHub webhook, and a public read API (`/api/v1`) with an OpenAPI document. Least-privilege roles, migrations in CI only, a database branch per PR and PGlite in tests ([ADR-0012](docs/adr/0012-postgres-neon-drizzle.md)).
- 🔜 **Go tooling (proposed):** Go runs outside the Vercel runtime: `gv`, a terminal MCP client for the site, and an hourly uptime checker in GitHub Actions that writes to Postgres and feeds the "Under the hood" status strip ([ADR-0013](docs/adr/0013-go-tooling-outside-vercel.md)).
- ✅ **Agent-readable web:** `/llms.txt`, `/cv.md`, `/cv.pdf`, a Human ⇄ Agent view toggle, an MCP server with four read-only tools ([ADR-0014](docs/adr/0014-mcp-server-sdk-v2.md)) and markdown negotiation on `/`, `/about` and the case studies, all built from `content/`; `proxy.ts` advertises an API catalog and an MCP server card via `Link` headers; `robots` allows search and answer crawlers while blocking AI-training crawlers.
- 🔄 **Privacy by design:** analytics run on cookieless PostHog (EU) through a first-party `/ingest` proxy: no cookies, no storage, no third-party scripts, so no cookie banner ([ADR-0005](docs/adr/0005-analytics-posthog-cookieless.md)). Live: pageviews and real-user Core Web Vitals; an e2e test fails if anything sets a cookie or storage entry. Planned: LLM cost and latency with the chat.

## Decision log

| ADR                                                      | Decision                                                          | Key trade-off                                                                                                              | Status                             |
| -------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| [0001](docs/adr/0001-ui-component-strategy.md)           | shadcn/ui on Base UI + custom signature components                | Speed for commodity UI vs a distinctive look; solved by owning the tokens and building signature parts by hand             | Accepted                           |
| [0002](docs/adr/0002-toolchain-and-quality-gates.md)     | oxlint, oxfmt, commitlint, PR-size gate                           | A younger ecosystem in exchange for much faster feedback loops                                                             | Accepted (tests → 0007)            |
| [0003](docs/adr/0003-graphify-knowledge-graph.md)        | Codebase knowledge graph for AI agents                            | Committing the graph shared it, but buried real diffs; reversed to local-only                                              | Superseded, kept for history       |
| [0004](docs/adr/0004-content-source-mdx.md)              | MDX in the repo via content-collections                           | One typed, AI-editable source for every surface, reviewed in PRs; no CMS UI for it                                         | Accepted, amended by 0009          |
| [0005](docs/adr/0005-analytics-posthog-cookieless.md)    | PostHog in cookieless mode, replacing GTM and Cookiebot           | No session replay or returning-visitor data, in exchange for no banner and no third-party scripts                          | Accepted                           |
| [0006](docs/adr/0006-ai-chat-vercel-ai-sdk.md)           | Vercel AI SDK + Claude, with guards and evals                     | SDK abstraction vs a hand-built stream; cached prompt vs RAG infrastructure                                                | Accepted, amended by 0010 and 0011 |
| [0007](docs/adr/0007-testing-strategy-testing-trophy.md) | Testing Trophy: mostly integration tests, no snapshots            | Fewer, higher-value tests; stories double as integration tests                                                             | Accepted                           |
| [0008](docs/adr/0008-experimental-go-route-handlers.md)  | Experimental Go route handlers                                    | Learning a new runtime vs operational spread; exited when Vercel's per-build images hit the registry cap                   | Superseded, kept for history       |
| [0009](docs/adr/0009-contentful-for-writing.md)          | Contentful for the Writing section, fetched at runtime            | Two content sources and a webhook to secure, in exchange for publishing without a deploy                                   | Accepted                           |
| [0010](docs/adr/0010-evidence-engine-rag-over-mcp.md)    | Evidence engine: RAG over the repo's history, served as MCP tools | Retrieval only where the corpus earns it (~90K tokens of history); the profile stays in a cached prompt                    | Proposed                           |
| [0011](docs/adr/0011-ai-security-and-cost-guards.md)     | AI security and cost guards                                       | More moving parts and 2–3 extra PRs, in exchange for two guards per threat and a hard spend ceiling in code                | Proposed                           |
| [0012](docs/adr/0012-postgres-neon-drizzle.md)           | Postgres on Neon with Drizzle                                     | Cold starts and a shared free-tier compute budget, in exchange for one database for search, metrics and a public API at €0 | Proposed                           |
| [0013](docs/adr/0013-go-tooling-outside-vercel.md)       | Go tooling outside the Vercel runtime                             | No Go on the request path, so no risk to deploys; Go proven in a CLI and scheduled jobs instead                            | Proposed                           |
| [0014](docs/adr/0014-mcp-server-sdk-v2.md)               | MCP server on the TypeScript SDK v2                               | A new major version, in exchange for serving both protocol eras statelessly from one route                                 | Accepted                           |
| [0015](docs/adr/0015-under-the-hood-code-view.md)        | "Under the hood": a Code view of the live page                    | A registry and notes to maintain, in exchange for always showing the deployed code, with no highlighter in the browser     | Accepted                           |

## AI-enabled SDLC

I treat the development workflow as a product. It has an architecture, guardrails and a feedback loop. This is harness engineering: the model writes the code, and the harness around it decides what it can see, what it can do and what has to pass. Coding agents (Claude Code) do much of the implementation, and everything they produce passes the same gates as hand-written code.

```text
 ticket → plan + ADR → slice into ≤200-line PRs → implement → review → CI gates → ship
            │               │                        │            │          │
       docs/adr/       /split-prs            knowledge graph   /simplify          lint, types,
                       pr-size gate          Context7 docs     /ponytail-review   tests, axe,
                                             bundled Next docs /code-review       size, commits
                                                               qa-tester
                                                     ▲                                 │
                                                     └─────────────────────────────────┘
                                                         /retro: each repeated miss climbs: memory → rule
                                                         → skill step → hook, lint rule or CI check
```

**The building blocks:**

- **Context engineering:** [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md) give the stack, the redesign direction and the rules. Agents read the Next.js docs bundled in `node_modules` and query Context7 before using a library API, so they don't rely on stale training data.
- **Retrieval over the codebase:** a [graphify](https://graphify.com) knowledge graph of code structure and cross-file relations. A `PreToolUse` hook sends the agent to the graph before it greps or reads files, which cuts tokens and wrong-file edits. Hooks in my global setup refresh the graph at session start and after each turn.
- **Reusable skills** ([`.claude/skills/`](.claude/skills/)): `/split-prs` plans work as ordered PRs; `/split-scan` triages refactor candidates; `/conventions-scan` checks a diff against the conventions, by lint and an unused-export check first and then by reading, in a separate [`checker`](.claude/agents/checker.md) agent told only to report; `/refresh-design` syncs the Claude Design canvas; `/design-review` measures its live artboards before giving feedback; `vercel-react-best-practices` encodes React and Next.js performance guidance.
- **Use cases as the QA contract:** [`docs/USE-CASES.md`](docs/USE-CASES.md) lists what a visitor or an agent can do, with stable IDs, the expected result and the test that covers it. A separate `qa-tester` agent checks the rows no test covers, in a real browser or over HTTP, logs the result in the file and never fixes code.
- **Deploy risk in every plan:** each plan rates its risk (low, medium or high) and names the deploy order, the rollback and any breaking change with a way to reproduce it. The rating is checked again against the real diff after each step.
- **Guardrail hooks:** a `PostToolUse` hook warns when a component crosses its size ceiling, so the agent proposes a split instead of growing the file.
- **Reviews matched to risk, and enforced:** size and risk set a step's level, and the level sets its checks and reviews (table in [Quality gates](#quality-gates)). A `Stop` hook in my global setup, the step gate, reads the session's own record and blocks the handover while a required step is missing. A step can only be skipped with a written reason, which shows in the handover. When every step in the plan is ✅, another `Stop` hook asks for `/memory-audit`.
- **Feedback loop:** after each step, `/retro` pulls out 0–3 lessons (my corrections, repeat review findings, tool quirks, wasted loops) and places each on a promotion ladder: private memory → rule text in `CLAUDE.md` or the conventions → a step in a skill → enforcement (a permission rule, hook, lint rule or CI check). A lesson moves up a rung when it comes back, and nothing is saved without my approval.
- **Design to code:** the visual direction was explored and locked in Claude Design, then snapshotted into [`docs/design/`](docs/design/README.md) (tokens, every page at 1440 and 390 px), so agents build from a spec, not a guess.
- **Human in the loop:** every change stops for review before it is committed. Permission `ask` rules make that a hard stop: the agent can't commit, push, open or merge a PR without my confirmation. Each PR is small enough for a person to read in full.

**How it keeps evolving.** The workflow is versioned in this repo and changes when the evidence says so:

- **Reversed a decision on cost.** The knowledge graph was first committed and published at `/graph`. It created noisy diffs and merge conflicts, so it became local-only ([ADR-0003](docs/adr/0003-graphify-knowledge-graph.md), with dated amendments).
- **Faster loops for faster agents.** ESLint and Prettier were replaced by oxlint and oxfmt, and `tsc` by TypeScript 7 native. Agents run the checks constantly, so check speed adds up.
- **Conventions promoted to lint rules.** Code conventions got stable IDs, and strict type-aware oxlint now enforces them, so reviews spend less time on style. The conventions and lint rules are shared across my repos from one personal source and synced here with repo-specific exceptions inline.
- **Testing strategy refined.** The first test plan in ADR-0002 was superseded by the Testing Trophy (ADR-0007), with AI route handlers tested through their real exports and only the model mocked.
- **Memory turned into rules.** The first `/memory-audit` cut the agent's private memory from 10 notes to 3. Four duplicated existing rules and were deleted. Three were promoted into rules and permission prompts. Only private and reference notes stayed.
- **From written rules to a gate.** The review steps were only text, and agents skipped some: `/split-scan` never ran in nine sessions. Now a hook checks that each step ran.
- **Review effort follows risk.** Every step used to get two reviews, even a ten-line one. Now size and risk pick the level, and findings come back in three groups: fixed, needs my call, no change needed.
- **Manual checks written down.** Flows no test covers had no written list. They now have IDs in `docs/USE-CASES.md`, and the first `qa-tester` run passed 10 of 10 on the dev server.
- **Skills adopted and vendored.** Community skills (React best practices) sit next to home-grown ones, and both are refreshed on purpose, not ad hoc.

## Quality gates

Five layers, cheapest first. Hooks give feedback in seconds. CI is the gate that counts, because hooks can be skipped.

| When                                      | Checks                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Each step** (local, before I review it) | the step gate: checks and reviews by level, see below                                                                                                                                                                                                                                                                                                                                            |
| **Pre-commit** (~4 s, staged files)       | gitleaks (secrets) · oxlint `--fix` + oxfmt · `typecheck` · unit tests related to the staged files · content schema · actionlint + zizmor on workflow files                                                                                                                                                                                                                                      |
| **Pre-push** (~9 s)                       | `knip` · all Vitest tests + every Storybook story                                                                                                                                                                                                                                                                                                                                                |
| **Every PR** (CI)                         | `format:check` · `lint` (oxlint, type-aware, warnings are errors) · `typecheck` (tsc 7) · `knip` · Vitest unit tests + every Storybook story in real Chromium · `next build` · Playwright e2e + axe in Chromium; page specs also in Firefox, WebKit, iPhone and Pixel sizes · PR size ≤200 · commitlint on commits and PR titles · Workflow lint (actionlint + zizmor) · GitGuardian secret scan |
| **Every release**                         | on the live site: share previews, structured data, sitemap, robots, agent endpoints, CV, security headers and redirects; a failure opens an issue                                                                                                                                                                                                                                                |

**The step gate** asks for these steps before a change is handed to me. Lines are added lines, without tests, docs and generated files. Critical means a path about auth, sessions, secrets, permissions, crypto, payments or migrations, at any size.

| Step                                                    | Follow-up (under 20) | Small (under 100) | Normal (100+)  | Critical        |
| ------------------------------------------------------- | -------------------- | ----------------- | -------------- | --------------- |
| Web platform guides read and compared with the diff     | –                    | UI                | UI             | UI              |
| Checks: format, lint, types, tests, knip, `/split-scan` | ✅                   | ✅                | ✅             | ✅              |
| `/conventions-scan`                                     | –                    | TS                | TS             | TS              |
| `/ponytail-review`                                      | ✅                   | ✅                | –              | under 100 lines |
| `/simplify`                                             | –                    | –                 | ✅             | 100+ lines      |
| `/code-review`                                          | low                  | medium            | medium         | high            |
| `/security-review`                                      | –                    | –                 | –              | ✅              |
| `/visual-qa` against the design                         | UI                   | UI                | UI             | UI              |
| `pnpm e2e:browsers`, five browser setups                | UI                   | UI                | UI             | UI              |
| `pnpm e2e:safari`, iOS Safari and Android Chrome        | –                    | UI                | UI             | UI              |
| `qa-tester`                                             | –                    | API writes        | UI, API writes | ✅              |
| Deploy risk checked again                               | –                    | ✅                | ✅             | ✅              |
| `/retro`                                                | –                    | ✅                | ✅             | ✅              |

UI, TS and API writes mean: only when the change touches them.

**actionlint and zizmor** both read the workflow files, for different things. actionlint checks GitHub Actions workflow syntax and correctness: expressions, action inputs, and (in CI, where shellcheck is installed) the shell scripts in `run:` steps. zizmor audits the CI/CD configuration for security vulnerabilities: unpinned actions, template injection, credentials left on the runner, and risky triggers. Details in [ADR-0002](docs/adr/0002-toolchain-and-quality-gates.md) (amendment of 2026-12-13).

**fallow** is a local report, not a gate: the VS Code extension shows duplicate code, complexity, security candidates and styling drift. knip stays the dead-code gate. [`.fallowrc.json`](.fallowrc.json) silences the reviewed false alarms, and ADR-0002 (amendment of 2026-12-25) gives the reason for each.

**Testing Trophy** ([ADR-0007](docs/adr/0007-testing-strategy-testing-trophy.md)), the strategy each new feature follows: static analysis first (types, lint, zod at every trust boundary); unit and fast-check property tests only for pure logic; integration as the biggest layer (stories, route handlers with a mocked model for AI evals); a thin e2e layer; no snapshots.

## GitHub issues

Planned work stays in my plans. Issues hold only what has no plan yet, and only collaborators can open them.

| Issue                                                                                                       | Opened by                                                                                                               | Closed by                              |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| **Failed live checks:** the site broke one of its checks after a release                                    | [`live.yml`](.github/workflows/live.yml), assigned to me; locked to collaborators; later failures become comments on it | the next release that passes           |
| **Known gaps:** small bugs I accepted for now                                                               | me, or an agent after I approve it                                                                                      | the PR that fixes it, with `Closes #N` |
| **Findings outside a change:** a review finds a problem the PR shouldn't grow to fix                        | me, or an agent after I approve it                                                                                      | the PR that fixes it, with `Closes #N` |
| **Questions and side tasks:** something that comes up next to the planned work and would get lost in a plan | me, or an agent after I approve it                                                                                      | my answer, or the PR that does it      |

Not for plan steps or one issue per PR: that would be a second place to keep up to date.

## Stack

| Layer     | Choice                                                                                                                       | Status                                                  |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Framework | Next.js 16, React 19; App Router + RSC                                                                                       | ✅ Live                                                 |
| Language  | TypeScript 7 (the Go port of `tsc`)                                                                                          | ✅ Live                                                 |
| UI        | Tailwind CSS v4 (`@theme`, OKLCH tokens), shadcn/ui on `@base-ui/react`, `cva`                                               | ✅ Live                                                 |
| Content   | MDX + zod via content-collections; Contentful for Writing                                                                    | 🔄 Profile and case studies live; Writing not built yet |
| Workbench | Storybook 11 (Next.js + Vite) with the a11y, docs and Vitest addons                                                          | ✅ Live                                                 |
| Testing   | Vitest 5 (browser mode), fast-check, Playwright + axe-core                                                                   | ✅ Live; property tests come with the first pure logic  |
| Tooling   | oxlint + tsgolint, oxfmt, knip, fallow (local), commitlint, husky + lint-staged, gitleaks, actionlint, zizmor, pnpm, Node 24 | ✅ Live                                                 |
| AI        | Vercel AI SDK, Claude (Haiku 5.5 and Sonnet 5.5), Model Context Protocol, Voyage embeddings, Chrome built-in AI              | 🔜 Planned                                              |
| Data      | Postgres on Neon (pgvector, full-text search), Drizzle, `/api/v1` + OpenAPI                                                  | 🔜 Planned                                              |
| Go        | `gv` CLI (MCP client), uptime checker in GitHub Actions                                                                      | 🔜 Planned                                              |
| Platform  | Vercel (Fluid compute)                                                                                                       | ✅ Live                                                 |
| Analytics | PostHog EU (cookieless)                                                                                                      | ✅ Live                                                 |

## Roadmap

Full brief: [docs/redesign/](docs/redesign/README.md).

| Phase                                                                                                      | Status     |
| ---------------------------------------------------------------------------------------------------------- | ---------- |
| Toolchain: oxlint, oxfmt, commitlint, knip, PR-size gate, TypeScript 7                                     | ✅ Done    |
| Foundation: ADRs, Testing Trophy, GV tokens + fonts, shadcn on Base UI, App Router shell, sitemap + robots | ✅ Done    |
| Storybook 11 with Design Kit, deployed at storybook.giannis-vasilopoulos.com                               | ✅ Done    |
| Experimental Go route handler (`/api/build-info`), exited back to TypeScript                               | ✅ Done    |
| Content: profile and case studies in MDX via content-collections; Contentful kept for Writing              | ✅ Done    |
| Analytics: cookieless PostHog, GTM and Cookiebot removed                                                   | ✅ Done    |
| Home page on the App Router; legacy stack deleted                                                          | ✅ Done    |
| Agent layer: `llms.txt`, CV, a real MCP server, a Human ⇄ Agent view toggle                                | ✅ Done    |
| First case study: this site, linked from Home                                                              | ✅ Done    |
| `/workflow` (how I build with AI, solo and in a team), then the Under the hood view                        | ⬜ Planned |
| AI guards, then the **evidence engine**: RAG over the repo history in Postgres, served as MCP tools        | ⬜ Planned |
| Full-stack proof: Postgres + Drizzle (metrics, `/api/v1` + OpenAPI), Go `gv` CLI and uptime checker        | ⬜ Planned |
| **Ask Giannis**: grounded chat with citations, generative UI, rate and spend limits, evals                 | ⬜ Planned |
| **JD fit report**: requirement-to-evidence mapping with honest gaps                                        | ⬜ Planned |
| Other case studies, `/system`, writing, ⌘K, labs                                                           | ⬜ Planned |

## Run locally

Requires Node 24+ and pnpm.

```bash
pnpm install                       # also generates the typed content collections
cp .env.local.example .env.local   # optional: PostHog key
pnpm dev                           # http://localhost:3000
pnpm storybook                     # http://localhost:6006
pnpm test && pnpm e2e              # Vitest, then Playwright + axe
pnpm build && pnpm e2e:safari      # iOS Safari + Android Chrome, needs Xcode and the Android SDK
```

To build or refresh the local knowledge graph (needs [graphify](https://graphify.com)):

```bash
graphify update . && graphify label . --missing-only && graphify export wiki
```

## Contact

[giannis-vasilopoulos.com](https://giannis-vasilopoulos.com) · [CV (PDF)](https://giannis-vasilopoulos.com/cv.pdf) · [LinkedIn](https://www.linkedin.com/in/giannisvasilopoulos) · [GitHub](https://github.com/giannis-vasilopoulos)
