# Dependency audit for the redesign

Date: 2026-11-28 · Related: [ADR-0001](../adr/0001-ui-component-strategy.md), [ADR-0002](../adr/0002-toolchain-and-quality-gates.md)

Status of each runtime dependency for the App Router + Tailwind + shadcn redesign. The legacy Pages Router stack and its dependencies were removed in phase 4 (below).

| Dependency                                | Status        | Reason                                                                                                        |
| ----------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------- |
| `next`, `react`, `react-dom`              | keep          | Framework.                                                                                                    |
| `tailwindcss` (+ postcss)                 | keep          | Styling for the redesign (Tailwind v4 `@theme` tokens).                                                       |
| `zod`                                     | keep          | Not imported yet. Planned for AI route handler and MCP tool schemas.                                          |
| `@modelcontextprotocol/server`            | keep          | Serves `/api/mcp` (ADR-0014). Replaced `@modelcontextprotocol/sdk` 1.x.                                       |
| `drizzle-orm`, `@neondatabase/serverless` | add (planned) | ADR-0012: Postgres on Neon (evidence index, metrics, public API). Dev: `drizzle-kit`, `@electric-sql/pglite`. |
| `@ai-sdk/mcp`                             | add (planned) | ADR-0010: Ask Giannis consumes `/api/mcp` as an MCP client.                                                   |
| `@upstash/ratelimit`, `@upstash/redis`    | add (planned) | ADR-0011: rate limits, quotas, spend breaker, answer cache.                                                   |
| `botid`                                   | add (planned) | ADR-0011: bot checks on the browser AI routes.                                                                |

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

## Removed in phase 4 (home on the App Router)

Deleted with the legacy Pages Router home, its components and `pages/` (the MCP stub moved to `app/api/mcp/route.ts`).

| Dependency                          | Reason                                                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `bootstrap`, `react-bootstrap`      | Global CSS and a generic look; replaced by Tailwind + GV tokens and shadcn/ui on Base UI.                                  |
| `@emotion/react`, `@emotion/styled` | Runtime CSS-in-JS doesn't support Server Components. `compiler.emotion` and the Vitest Rolldown workaround went with them. |
| `facepaint`                         | Emotion breakpoint helper; Tailwind responsive variants replace it.                                                        |
| `react-scroll`                      | Native anchor links and CSS `scroll-behavior` are enough.                                                                  |
| `react-intersection-observer`       | Reveals are CSS scroll-driven animations.                                                                                  |
| `prop-types`                        | The redesign is TypeScript only.                                                                                           |
| `contentful`                        | ADR-0009: Writing will read the Delivery API with `fetch`. `/api/revalidate` went with the client.                         |

## Dev tooling

ESLint, Prettier and their plugins are replaced by oxlint and oxfmt (ADR-0002), so they aren't bumped. TypeScript 7 lands together with oxlint, because typescript-eslint can't load TypeScript 7.
