# ADR-0012: Postgres on Neon with Drizzle, for the evidence index, the engineering metrics and a public API

- **Status:** Proposed
- **Date:** 2026-12-10
- **Amends:** [ADR-0010](0010-evidence-engine-rag-over-mcp.md) (the evidence index moves from Upstash Vector to Postgres; ADR-0010 now picks its option D)
- **Related:** [ADR-0005](0005-analytics-posthog-cookieless.md) (no visitor data), [ADR-0007](0007-testing-strategy-testing-trophy.md) (integration tests first), [ADR-0009](0009-contentful-for-writing.md) (tag revalidation), [ADR-0011](0011-ai-security-and-cost-guards.md) (cost envelope, least privilege), [ADR-0013](0013-go-tooling-outside-vercel.md) (the Go uptime checker writes here)

## Context

The owner wants the site to prove full-stack work, not only frontend and AI: **Postgres, Drizzle and Node.js**, the stack they use most. Portfolio guidance for 2026 agrees on what counts:

- a live app where frontend, backend, database and deployment work together;
- type-safe data access;
- real backend workloads (webhooks, jobs, APIs), not a single-table CRUD demo;
- tests and API docs.

Three planned workloads need a database:

1. **The evidence index** (ADR-0010): embeddings, full-text search, metadata, incremental updates.
2. **Engineering metrics** for `/workflow`: PRs (counted lines, review rounds, time to merge), CI runs, "Caught in review" findings, Lighthouse scores per deploy, and uptime from the Go checker (ADR-0013). This is real data from the owner's own process, so it proves the small-PR discipline with numbers.
3. **A public read API** (`/api/v1/*`) with an OpenAPI document. This also fixes `public/.well-known/api-catalog`, which today points at `/api/hello` and `/openapi.json`, neither of which exists.

The cost ceiling is €1–2 a month (ADR-0011).

Docs checked (2026-12-10):

- **Neon** (Context7):
  - Free plan: $0, 100 CU-hours of compute per project per month, 0.25–2 CU, 1 GB storage per project, 10 branches, 5 GB transfer.
  - Scale to zero after 5 idle minutes, which can't be turned off on Free. A cold start takes a few hundred ms, typically under 500 ms.
  - GitHub Actions create and delete a branch per PR and post a schema diff comment.
  - Extra branches cost $1.50 per branch-month, so cleanup is required.
- **Drizzle** (Context7):
  - `vector()` columns with HNSW `vector_cosine_ops` indexes and `cosineDistance`;
  - `tsvector` generated columns with GIN indexes;
  - the `neon-http` driver over `@neondatabase/serverless`;
  - PGlite as an in-process Postgres;
  - drizzle-kit migrations.
- **zod 4** (Context7): `z.toJSONSchema()` emits JSON Schema draft 2020-12, the dialect OpenAPI 3.1 uses. No generator package is needed.
- **Next.js 16.5** (`node_modules/next/dist/docs/`): `use cache` needs `cacheComponents`, which the site doesn't enable. `unstable_cache` caches non-`fetch` data such as database queries, with tags, and its entries persist across deployments.

**Not verified:** pgvector inside PGlite, and the details of Drizzle's zod integration. Both are checked in the PR that first needs them.

### Options considered

| Option                                     | Pros                                                                                                                            | Cons                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **A. Neon Postgres + Drizzle**             | Free tier fits; branch per PR; pgvector and full-text search in one database; serverless HTTP driver. The owner's target stack. | Cold starts after 5 idle minutes. A CU-hour budget to manage. 10 branches on Free.               |
| **B. Supabase Postgres + Drizzle**         | Postgres too, with auth, storage and realtime bundled.                                                                          | Most of the bundle goes unused. Free-tier pause rules to check. Less of a fit for branch-per-PR. |
| **C. Keep Upstash Vector, no Postgres**    | Already decided in ADR-0010's first draft. No SQL to own.                                                                       | Proves nothing about Postgres or Drizzle. Metrics and the API would need yet another store.      |
| **D. Prisma instead of Drizzle**           | Popular, with a mature migration tool.                                                                                          | Not the owner's stack. Heavier client. Vector and full-text search mostly through raw SQL.       |
| **E. Self-hosted Postgres on a small VPS** | Full control, no cold starts.                                                                                                   | Costs money every month, plus backups, patching and uptime to run alone.                         |

## Decision

Adopt **option A**: one Neon Postgres project on the Free plan, accessed through Drizzle, in the same region as the Vercel functions.

**Schema and migrations.**

- The schema lives in `src/lib/db/schema/*.ts`. Migrations are generated by drizzle-kit into `db/migrations/` and committed.
- CI runs `drizzle-kit check`. A destructive change (dropping a table or column, changing a type) fails CI unless the PR has the `db/destructive` label.
- Migrations run only in CI, never at build or request time:
  - against the PR's Neon branch while the PR is open;
  - against the main branch after merge.
- Starting tables:
  - `evidence_chunk` (ADR-0010);
  - `pull_request`, `ci_run`, `review_finding`, `deploy_metric`;
  - `probe_result` (ADR-0013).

  Plus materialized views for the `/workflow` numbers (rolling median PR size, p75 CI duration, findings by category and month), refreshed after each ingest.

**Access.**

- Route handlers and Server Components use the `neon-http` driver: one HTTP round trip per query, with no pool to manage in serverless.
- CI scripts that need transactions use the pooled connection string.
- **Least-privilege roles:**

  | Role             | Rights                                  | Holder               |
  | ---------------- | --------------------------------------- | -------------------- |
  | `app_reader`     | `SELECT` only                           | site runtime         |
  | `metrics_writer` | `INSERT`/`UPDATE` on the metrics tables | GitHub webhook route |
  | `indexer`        | writes to `evidence_chunk`              | CI index job         |
  | `prober`         | `INSERT` on `probe_result`              | Go uptime checker    |
  | `migrator`       | DDL                                     | CI migrate job       |

  Each role has a `statement_timeout`.

- All SQL goes through Drizzle's query builder or its `sql` template, so values are bound parameters. `sql.raw` is not allowed, and CI greps for it.

**Caching, so visitors rarely wake the database.**

- Database reads in Server Components are wrapped in `unstable_cache` with tags (`db:metrics`, `db:evidence`, `db:probe`).
- The webhook, the index job and the checker call `revalidateTag` after writing, as ADR-0009 does for Contentful.
- Moving to `use cache` belongs to a later decision on `cacheComponents`.

**Writes.**

- A GitHub webhook route (`app/api/github/webhook/route.ts`) receives `pull_request` and `workflow_run` events:
  - it verifies the `X-Hub-Signature-256` HMAC with `node:crypto`;
  - upserts with `ON CONFLICT`, keyed by delivery id and entity id, so redeliveries are harmless;
  - then revalidates.
- A backfill script loads the history once.

**Public read API.**

- `/api/v1/projects`, `/api/v1/experience`, `/api/v1/metrics`, `/api/v1/evidence/search`:
  - zod-validated query parameters;
  - cursor pagination;
  - `ETag` and `Cache-Control`;
  - ADR-0011's rate limits;
  - read-only, through `app_reader`.
- `/openapi.json` is assembled from the same zod schemas with `z.toJSONSchema()` (OpenAPI 3.1, no generator dependency). A docs page renders it.
- The MCP tools reuse the same schemas, and `api-catalog` points at the real document.

**Testing** (ADR-0007).

- **Vitest integration tests** run the real migrations against PGlite in-process: queries, the hybrid search SQL, upserts, the materialized views. If pgvector doesn't load in PGlite, the vector part of those tests runs only in the Neon job below.
- **Per PR:** one job migrates the PR's Neon branch, then runs the route-handler and API tests against it. The schema diff is posted on the PR.
- **Branch hygiene:** branches are deleted when the PR closes, and a scheduled job removes stale ones, staying within Free's 10 branches.

**Compute budget** (Free: 100 CU-hours a month).

- Compute is capped at 0.25–0.5 CU, which gives 200–400 active hours.
- Expected use:
  - visitors: mostly cache hits;
  - the uptime checker: about 15 CU-hours a month at hourly checks (ADR-0013);
  - CI branches and ingest: a few hours.
- A monthly check of the Neon usage page joins the owner's routine (plan step R8).

**Data policy.** Only public data goes into Postgres: the public repo's history, the owner's own metrics, uptime results. **Never visitor data** (ADR-0005). Contact messages and chat logs stay out.

**Showing it.**

- Fig. 1 gets a Postgres node.
- `/workflow` gets "By the numbers".
- `/system` gets a "Database" sheet: schema diagram, migration count, last migration, table and index sizes, rows per table.
- An API docs page.

**New dependencies:**

- runtime: `drizzle-orm`, `@neondatabase/serverless`;
- dev: `drizzle-kit`, `@electric-sql/pglite`.

Each is checked with Context7 in the PR that adds it. Upstash Vector (`@upstash/vector`) is dropped from the plan. Upstash Redis stays for ADR-0011's rate limits, breaker and answer cache, so a sleeping database never slows a guard check.

## Consequences

**Positive**

- One database proves Postgres depth on real data: vector and full-text search in one query, window functions, materialized views, idempotent webhooks, migrations with a branch per PR, and least-privilege roles.
- One schema source: Drizzle tables → zod → API, OpenAPI and MCP tool schemas.
- €0 on Neon Free, and the HTTP driver needs no pool.

**Negative / risks**

- Cold starts: the first uncached request after 5 idle minutes waits a few hundred ms. Caching hides most of them, and the API sets `Cache-Control` accordingly.
- The CU-hour budget is shared by visitors, CI and the checker. Overrunning it suspends the database until the month resets, so cached pages keep working and the API answers 503 with `Retry-After`.
- Neon becomes a dependency of the build for pages that read it at build time. Builds without `DATABASE_URL` render empty states, not failures, so forks and Storybook still build (as in ADR-0009).
- More secrets: one connection string per role, kept in Vercel and GitHub Actions only, never `NEXT_PUBLIC_`.
- More to review: SQL, migrations and roles. DB PRs get `/code-review high` when they touch roles, the webhook or migrations.

**Follow-ups**

- Owner: create the Neon project (Free, same region as Vercel functions, 0.25–0.5 CU), the roles, the GitHub secrets (`NEON_API_KEY`, `NEON_PROJECT_ID`, role URLs) and the GitHub webhook secret.
- Check pgvector in PGlite and Drizzle's zod integration in the first DB PR, and record the result here.
- Decide on `cacheComponents` separately, if `use cache` becomes worth it.
