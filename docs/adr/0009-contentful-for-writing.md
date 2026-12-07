# ADR-0009: Contentful for the Writing section

- **Status:** Accepted
- **Date:** 2026-12-06
- **Amends:** [ADR-0004](0004-content-source-mdx.md) (its "Remove Contentful" decision). Everything else in ADR-0004 stands.
- **Related:** [ADR-0006](0006-ai-chat-vercel-ai-sdk.md) (chat corpus), [ADR-0007](0007-testing-strategy-testing-trophy.md) (route handlers tested end to end)

## Context

ADR-0004 moved all content to MDX and dropped Contentful, because recruiters see consistent content, not the CMS behind it. The owner wants a headless-CMS integration on the profile anyway, since it is a common requirement in frontend roles. It only counts if it is visible and well built, not a fetch call hidden behind a page.

A CMS earns its place where content changes often and should go live without a deploy. That describes the Writing section (articles and short notes), not the profile or the case studies. Those stay in MDX, where PRs review them and agents can edit them.

What Contentful offers that fits (Contentful docs via Context7, 2026-12-06):

- Rich text with embedded entries and assets, rendered by `@contentful/rich-text-react-renderer` with custom node renderers.
- Webhooks filtered by topic (`Entry.publish`, `Entry.unpublish`) and content type, with secret custom headers, and **signed requests** (HMAC-SHA256 over method, path, signed headers and body, plus `x-contentful-timestamp` for a one-minute TTL).
- The Content Preview API plus `@contentful/live-preview`: inspector mode (click a field to open it in the editor) and live updates, with an App Router RSC example. Draft mode route via `@contentful/vercel-nextjs-toolkit` or a few lines of our own.
- Migrations as code (`contentful-migration`) and two environments (Free plan).
- An official MCP server (`https://mcp.contentful.com/mcp`), so an agent can draft posts.

Next.js 16 (`node_modules/next/dist/docs/app/api-reference/functions/revalidateTag.md`): `revalidateTag(tag, 'max')` works in Route Handlers, with stale-while-revalidate. `fetch(url, { next: { tags } })` assigns the tag, so `cacheComponents` isn't needed. The single-argument form is deprecated.

Free plan (Contentful help pages, checked 2026-12-06): 100,000 API calls a month across CDA/CPA/CMA, 10,000 records, 25 content types, 2 environments. **The Free plan is for "testing and learning", not commercial use.** A personal portfolio is a grey area: the owner checks this before launch.

### Options considered

| Option                                                            | Pros                                                                                                         | Cons                                                                                                   |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| **A. Keep ADR-0004 (MDX only)**                                   | One source, no secrets, no runtime fetch.                                                                    | No headless-CMS work to show.                                                                          |
| **B. Contentful for everything**                                  | The largest CMS surface.                                                                                     | Undoes ADR-0004: profile and case studies leave PR review, and every agent surface needs mapping code. |
| **C. Contentful pulled at build into content-collections**        | Agent surfaces stay unchanged (a `transform` can fetch).                                                     | Publishing needs a redeploy, which throws away the main reason to use a CMS.                           |
| **D. Contentful for Writing only, fetched at runtime and tagged** | Publish without a deploy. Webhook, preview and rich-text work to show. Profile and case studies stay in MDX. | Two content sources. A webhook endpoint to secure. Secrets back in CI for the Writing build.           |

## Decision

Adopt **option D**.

- **Scope.** Contentful holds the `post` content type (article and short note, told apart by a `kind` field) plus its embedded types (`codeBlock`, `callout`, `figure`). Profile, case studies, Caught in review and workflow stay in MDX.
- **Fetching.** A small `src/lib/cms/` module calls the Content Delivery API with `fetch` (no `contentful` SDK) and tags every request `cms:post`. Responses are parsed with zod, as ADR-0004 does for MDX, so a missing field fails loudly. The legacy `src/lib/contentful.js` and the `contentful` package go in phase 4 as planned.
- **Rendering.** `@contentful/rich-text-react-renderer` maps nodes onto the same Prose components that MDX uses, so a Contentful post and an MDX case study look the same. Embedded entries map to the GV components.
- **One source for agents.** A rich-text → markdown serializer (our own, small) feeds `/writing/<slug>.md`, `llms-full.txt`, the MCP tools and the chat corpus. Every surface calls one `getPosts()`, so ADR-0004's "no surface keeps its own copy" still holds.
- **Publishing.** A Contentful webhook (`Entry.publish`, `Entry.unpublish`, filtered to `post`) calls `app/api/cms/revalidate/route.ts`. The handler verifies the signature with `node:crypto` (no dependency), then calls `revalidateTag('cms:post', 'max')`. The chat corpus is tagged too, so a new post reaches "Ask Giannis" without a deploy.
- **Preview.** Draft mode plus the Content Preview API, with `@contentful/live-preview` inspector mode only while draft mode is on. The SDK never ships to public visitors.
- **Content model as code.** Migrations live in `cms/migrations/`. A manual CI workflow runs them against a `staging` environment first, then `master`.
- **Showing it.** The architecture figure, the "Under the hood" sheet, the Writing page and the "this site" case study name Contentful and show the publish → webhook → revalidate path (see the kickoff plan's design updates).
- **New dependencies:** `@contentful/rich-text-react-renderer` and `@contentful/rich-text-types` (runtime), `@contentful/live-preview` (runtime, preview only), `contentful-migration` (dev). Each is checked with Context7 in the PR that adds it.

## Consequences

**Positive**

- A real headless-CMS integration: content modelling, rich-text rendering, signed webhooks, tag revalidation, draft preview, migrations in CI.
- Posts go live in seconds, from any device, with no deploy.
- Profile and case studies keep ADR-0004's benefits.

**Negative / risks**

- Two content sources. The markdown serializer and `getPosts()` are required, or the agent surfaces drift from the pages.
- The Writing pages, sitemap and agent surfaces fetch from Contentful at build time and on revalidate. CI and Vercel need `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ACCESS_TOKEN`, `CONTENTFUL_PREVIEW_ACCESS_TOKEN` and `CONTENTFUL_WEBHOOK_SIGNING_SECRET`. Builds without them render an empty Writing list, not a failure, so forks and Storybook still build.
- The webhook route is a public endpoint. Signature plus timestamp check, POST only, and no work beyond `revalidateTag`. It is tested end to end with a signed fixture (ADR-0007).
- Posts are not reviewable in PRs. That is acceptable for writing, and it's the point.
- Free plan terms (non-commercial) and the 100,000 calls a month. Tagged caching keeps calls to roughly one per revalidation per page.
- Contentful's own MCP server and AI Actions are optional extras, not part of this decision.
