# ADR-0004: Content source, MDX in the repo via content-collections

- **Status:** Accepted, amended by [ADR-0009](0009-contentful-for-writing.md) (Contentful stays for the Writing section)
- **Date:** 2026-11-30
- **Related:** [docs/redesign/README.md](../redesign/README.md), [dependencies.md](../redesign/dependencies.md)

## Context

The current site loads its content from Contentful at build time (`src/lib/contentful.js`). The redesign needs the same content in many shapes:

- pages (Home, About, case studies, writing);
- SEO: sitemap, JSON-LD, Open Graph images;
- agent surfaces: `llms.txt`, `llms-full.txt`, markdown negotiation in `proxy.ts`, `/cv.md` and `/cv.pdf`, MCP tools, WebMCP tools;
- the grounding corpus for the "Ask Giannis" chatbot.

Today these drift apart: `proxy.ts` says "Software Engineer" and lists different skills than the site, and the WebMCP summary is hard-coded in `_app.tsx`.

A headless CMS could look good to recruiters, but they never see it. What they see is whether every surface says the same thing.

### Options considered

| Option                                   | Pros                                                                                                                                               | Cons                                                                                                                                                                           |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A. Keep Contentful + generated types** | Editing UI. A "headless CMS integration" to point at.                                                                                              | Build depends on an external API and needs secrets in CI. Every agent surface needs its own fetch and mapping code. Content isn't reviewable in PRs, and agents can't edit it. |
| **B. `@next/mdx` only**                  | Official, smallest dependency set.                                                                                                                 | No frontmatter support. Listing and validating content, and reading raw markdown for llms.txt or the chat corpus, all need hand-written fs code.                               |
| **C. MDX + content-collections**         | Typed collections validated with zod at build. Raw markdown (`content`) and compiled MDX from one file. A Next adapter (`withContentCollections`). | Three build-time packages and a generated `.content-collections/` folder.                                                                                                      |

## Decision

Adopt **option C**. Remove Contentful.

- Content lives in `content/` as MDX (case studies, posts, pages), plus typed data files for structured profile data (experience, stack, links).
- `content-collections.ts` defines one collection per content type, each with a zod schema. A missing or wrong field fails the build.
- Every surface reads from the generated collections: pages, `sitemap.ts`, JSON-LD, `llms.txt`, `/cv.md`, MCP, WebMCP and the chat corpus. No surface keeps its own copy of the content.
- Packages: `@content-collections/core`, `@content-collections/next`, `@content-collections/mdx`. `withContentCollections` is the outermost plugin in `next.config.ts`.

## Consequences

**Positive**

- One source of truth. The Agent View can show the same content as markdown, JSON-LD and MCP output, which is the architecture story.
- Content changes go through PRs, CI and review like code. AI agents can edit content.
- No API calls or secrets at build time. CI builds without Contentful credentials.

**Negative / risks**

- No editing UI. Fine for a single-author site.
- Generated code in `.content-collections/` must be git-ignored and excluded from oxlint and oxfmt.
- content-collections is a smaller project than Next itself. If it stalls, the MDX files stay valid and can move to option B.

**Follow-ups**

- ✅ Port the existing Contentful content into `content/` before deleting `src/lib/contentful.js` and the `contentful` dependency (done in phase 4).
- ✅ Remove the Contentful variables from `.env.local.example` and the CI build env (phase 4; Writing re-adds what it needs, ADR-0009).
