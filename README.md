# Giannis Vasilopoulos — Portfolio

**Senior frontend engineer.** This repo is my portfolio site and a live example of how I work: a modern Next.js stack, a real design system, strict quality gates, and AI coding agents working within the same rules as a human engineer.

[![Live site](https://img.shields.io/badge/site-giannis--vasilopoulos.com-0b0b0b)](https://giannis-vasilopoulos.com)
[![Storybook](https://img.shields.io/badge/Storybook-live-FF4785?logo=storybook&logoColor=white)](https://storybook.giannis-vasilopoulos.com)
[![CI](https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/actions/workflows/ci.yml/badge.svg)](https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7_native-3178C6?logo=typescript&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)
![Built with Claude Code](https://img.shields.io/badge/built_with-Claude_Code-D97757?logo=anthropic&logoColor=white)

> **In 30 seconds:** a full rebuild is in progress, done in public, one PR of 200 lines or fewer at a time. Every step has a written architecture decision ([8 ADRs](docs/adr/)), a Storybook story, tests and a CI gate. The finished site will be **AI-native**: you can chat with my CV, paste a job description to get a fit report, and add me to your own AI assistant through MCP.

---

## What this repo shows

| Skill                        | Where to see it                                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Modern React and Next.js** | Next.js 16 App Router, React 19, React Server Components, `proxy.ts` content negotiation, a gradual migration away from the Pages Router                                                                                              |
| **Design systems**           | GV System tokens (OKLCH, Tailwind v4 `@theme`), shadcn/ui on Base UI, signature components, a live [Storybook](https://storybook.giannis-vasilopoulos.com) with a Design Kit panel                                                    |
| **Architecture**             | [ADRs](docs/adr/) for every real decision: components, toolchain, content, analytics, AI, testing, and a Go runtime                                                                                                                   |
| **Quality at speed**         | Rust- and Go-based tooling (oxlint, oxfmt, TypeScript 7 native), Testing Trophy tests, axe accessibility checks in e2e, knip, PRs capped at 200 lines                                                                                 |
| **AI-enabled SDLC**          | Claude Code with project rules, custom skills, hooks, a codebase knowledge graph and MCP servers ([details below](#ai-enabled-sdlc))                                                                                                  |
| **AI product engineering**   | Planned: a grounded "Ask Giannis" chat, a job-description fit report, an MCP server, `llms.txt`, and an Agent View, all on the Vercel AI SDK + Claude with cost and abuse guards ([ADR-0006](docs/adr/0006-ai-chat-vercel-ai-sdk.md)) |

## Stack

| Layer          | Choice                                                                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | Next.js 16 (App Router, RSC), React 19                                                                                                                          |
| Language       | TypeScript 7 (`@typescript/native`, the Go port of `tsc`), plus one experimental Go route handler ([ADR-0008](docs/adr/0008-experimental-go-route-handlers.md)) |
| UI             | Tailwind CSS v4, shadcn/ui on `@base-ui/react`, `class-variance-authority`, GV System tokens                                                                    |
| Docs and UI QA | Storybook 11 (Next.js + Vite) with the a11y, docs and Vitest addons                                                                                             |
| Testing        | Vitest 5 (browser mode with Playwright), fast-check property tests, Playwright e2e + axe                                                                        |
| Tooling        | oxlint (type-aware via tsgolint), oxfmt, knip, commitlint, husky + lint-staged, pnpm, Node 24                                                                   |
| AI (planned)   | Vercel AI SDK + Claude, Model Context Protocol (`@modelcontextprotocol/sdk`), Chrome built-in AI                                                                |
| Content        | Moving from Contentful to MDX in the repo via content-collections ([ADR-0004](docs/adr/0004-content-source-mdx.md))                                             |
| Analytics      | Moving to cookieless PostHog: no cookie banner ([ADR-0005](docs/adr/0005-analytics-posthog-cookieless.md))                                                      |

## AI-enabled SDLC

I build this site with AI coding agents (Claude Code). Guardrails keep their output small, reviewable and true to the architecture. AI-written code passes the same gates as code I write by hand.

```text
ticket → plan (+ ADR when warranted) → split into PRs of ≤200 lines → implement → review → CI gates → ship
              │                              │                         │            │
        docs/adr/                      /split-prs skill      graphify + Context7   /ponytail-review
                                       pr-size CI check      + Next.js bundled     /code-review
                                                             docs                  oxlint, tests, axe
```

- **Agent rules as code:** [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md) give the stack, the conventions and the redesign direction. [`.claude/rules/conventions.md`](.claude/rules/conventions.md) sets coding conventions with stable IDs, and oxlint enforces most of them.
- **Custom skills** in [`.claude/skills/`](.claude/skills/):
  - `/split-prs` plans work as ordered PRs of 200 lines or fewer.
  - `/split-scan` finds refactor candidates.
  - `/refresh-design` pulls the latest Claude Design canvas.
  - The vendored `vercel-react-best-practices` skill guides React and Next.js code.
- **Hooks** in [`.claude/settings.json`](.claude/settings.json): one sends the agent to the knowledge graph before it greps or reads files; another warns when a component grows past its size limit.
- **Codebase knowledge graph:** [graphify](https://graphify.com) maps the code into a local graph. Agents query it instead of reading files at random, which is faster and uses fewer tokens ([ADR-0003](docs/adr/0003-graphify-knowledge-graph.md)).
- **Up-to-date docs:** agents read the Next.js docs bundled in `node_modules` and query Context7 before writing code against a library, so they don't rely on stale training data.
- **Design to code:** the visual direction was explored and locked in **Claude Design**, then snapshotted into [`docs/design/`](docs/design/README.md) (tokens, every page at 1440 and 390 px) so agents build from the spec.
- **Small PRs, on the record:** each PR stays at 200 changed lines or fewer (tests, docs and generated files excluded) and uses a Conventional Commit title. CI enforces both.

## Quality gates (every PR)

`format:check` · `lint` (oxlint, type-aware) · `typecheck` (tsc 7) · `knip` · Vitest unit tests + Storybook stories · `next build` · Go formatting · Playwright e2e + axe · PR size ≤200 · commitlint

Testing follows the **Testing Trophy** ([ADR-0007](docs/adr/0007-testing-strategy-testing-trophy.md)): mostly integration tests (stories and route handlers called through their real exports, with only the model mocked), a few unit and property tests, a thin e2e layer, and no snapshots.

## Roadmap

Rebuild from Pages Router + Bootstrap + Emotion to App Router + Tailwind + shadcn/Base UI. Full brief: [docs/redesign/](docs/redesign/README.md).

| Phase                                                                                                  | Status     |
| ------------------------------------------------------------------------------------------------------ | ---------- |
| Toolchain: oxlint, oxfmt, commitlint, knip, PR-size check, TypeScript 7                                | ✅ Done    |
| Foundation: ADRs, Vitest + Playwright, GV tokens + fonts, shadcn init, App Router shell, SEO           | ✅ Done    |
| Storybook 11 with a Design Kit, deployed at storybook.giannis-vasilopoulos.com                         | ✅ Done    |
| Experimental Go route handler (`/api/build-info`)                                                      | ✅ Done    |
| Content in MDX (content-collections), replacing Contentful                                             | ⬜ Next    |
| Cookieless analytics (PostHog), dropping GTM and Cookiebot                                             | ⬜ Planned |
| Home page on the App Router; legacy dependencies deleted                                               | ⬜ Planned |
| Agent layer: `llms.txt`, CV, a real MCP server, a Human ⇄ Agent view toggle                            | ⬜ Planned |
| **Ask Giannis**: a grounded chat with citations, generative UI, rate and spend limits, evals           | ⬜ Planned |
| **JD fit report**: paste a job description, get evidence for each requirement and honest gaps          | ⬜ Planned |
| Case studies, `/workflow` (how I build with AI), `/system`, writing, ⌘K, an "Under the hood" HUD, labs | ⬜ Planned |

## Run locally

Requires Node 24+ and pnpm.

```bash
pnpm install
cp .env.local.example .env.local   # Contentful credentials, until the MDX move lands
pnpm dev                           # http://localhost:3000
pnpm storybook                     # http://localhost:6006
pnpm test && pnpm e2e              # Vitest, then Playwright + axe
```

To build or refresh the local knowledge graph (needs [graphify](https://graphify.com)):

```bash
graphify update . && graphify label . --missing-only && graphify export wiki
```

## Contact

[giannis-vasilopoulos.com](https://giannis-vasilopoulos.com) · [GitHub](https://github.com/giannis-vasilopoulos)
