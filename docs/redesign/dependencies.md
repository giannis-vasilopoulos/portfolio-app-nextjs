# Dependency audit for the redesign

Date: 2026-11-28 · Related: [ADR-0001](../adr/0001-ui-component-strategy.md), [ADR-0002](../adr/0002-toolchain-and-quality-gates.md)

Status of each runtime dependency ahead of the App Router + Tailwind + shadcn redesign. Dependabot ignores deps marked **remove in redesign** (no update PRs); they are deleted together with the legacy Pages Router code that imports them.

| Dependency                                | Status             | Reason                                                                                                        | Removed by                        |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `next`, `react`, `react-dom`              | keep               | Framework.                                                                                                    | —                                 |
| `tailwindcss` (+ postcss)                 | keep               | Styling for the redesign (Tailwind v4 `@theme` tokens).                                                       | —                                 |
| `zod`                                     | keep               | Not imported yet. Planned for AI route handler and MCP tool schemas.                                          | —                                 |
| `@modelcontextprotocol/sdk`               | keep               | Not imported yet. `/api/mcp` is a stub that this SDK will implement.                                          | —                                 |
| `drizzle-orm`, `@neondatabase/serverless` | add (planned)      | ADR-0012: Postgres on Neon (evidence index, metrics, public API). Dev: `drizzle-kit`, `@electric-sql/pglite`. | —                                 |
| `@ai-sdk/mcp`                             | add (planned)      | ADR-0010: Ask Giannis consumes `/api/mcp` as an MCP client.                                                   | —                                 |
| `@upstash/ratelimit`, `@upstash/redis`    | add (planned)      | ADR-0011: rate limits, quotas, spend breaker, answer cache.                                                   | —                                 |
| `botid`                                   | add (planned)      | ADR-0011: bot checks on the browser AI routes.                                                                | —                                 |
| `contentful`                              | remove in redesign | ADR-0009: Writing reads the Delivery API with `fetch`; the SDK goes with the legacy home.                     | Phase 4                           |
| `bootstrap`                               | remove in redesign | Global CSS and a generic look. Replaced by Tailwind + GV tokens.                                              | App Router shell / home migration |
| `react-bootstrap`                         | remove in redesign | Replaced by shadcn/ui on Base UI.                                                                             | App Router shell / home migration |
| `@emotion/react`                          | remove in redesign | Runtime CSS-in-JS doesn't support Server Components.                                                          | Home migration                    |
| `@emotion/styled`                         | remove in redesign | Same as above.                                                                                                | Home migration                    |
| `facepaint`                               | remove in redesign | Emotion breakpoint helper. Tailwind responsive variants replace it.                                           | Home migration                    |
| `react-scroll`                            | remove in redesign | Native `scroll-behavior` and anchor links are enough.                                                         | Home migration                    |
| `react-intersection-observer`             | remove in redesign | Reveal animations move to CSS scroll-driven animations. Major 11 skipped.                                     | Home migration                    |
| `prop-types`                              | remove in redesign | Redesign is TypeScript only.                                                                                  | Home migration                    |

## Removed now (chore/update-deps)

| Dependency              | Reason                                                                        |
| ----------------------- | ----------------------------------------------------------------------------- |
| `cors`, `@types/cors`   | Not imported anywhere.                                                        |
| `@emotion/babel-plugin` | Unused. Next's SWC `compiler.emotion` does the transform.                     |
| `sharp`                 | Already an optional dependency of `next`, so the explicit entry is redundant. |

## Removed in phase 3 (analytics)

| Dependency            | Reason                                                                         |
| --------------------- | ------------------------------------------------------------------------------ |
| `@next/third-parties` | Loaded GTM. Replaced by cookieless PostHog through `/ingest` (ADR-0005, #189). |

## Dev tooling

ESLint, Prettier and their plugins are replaced by oxlint and oxfmt (ADR-0002), so they aren't bumped. TypeScript 7 lands together with oxlint, because typescript-eslint can't load TypeScript 7.
