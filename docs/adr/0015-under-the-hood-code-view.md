# ADR-0015: "Under the hood" is a Code view of the live page, with source highlighted at build time

- **Status:** Accepted
- **Date:** 2026-12-27
- **Amends:** [ADR-0001](0001-ui-component-strategy.md) (the toggle gets a third view; the "under the hood" HUD becomes part of it), [ADR-0010](0010-evidence-engine-rag-over-mcp.md) and [ADR-0013](0013-go-tooling-outside-vercel.md) (their HUD rows go to its status strip)
- **Related:** [ADR-0005](0005-analytics-posthog-cookieless.md) (no storage), [ADR-0007](0007-testing-strategy-testing-trophy.md)

## Context

The site shows its content to people (Human) and to tools (Agent). It doesn't show how it is built, which is what a senior engineer reviewing the portfolio wants to judge: small PRs, written decisions, tests.

The redesign also planned a separate "Under the hood" HUD: a popover with Web Vitals, build data and a source link per section. A code view next to it would give visitors two entry points to overlapping content.

Docs checked (Context7 and the Next.js 16.5 bundled docs, 2026-12-27): Shiki `createHighlighterCore`, its JavaScript regex engine and CSS-variable themes; content-collections; static route handlers with `generateStaticParams`; `useReportWebVitals`.

### Options considered

**Shape of the view**

| Option                                         | Pros                                                                                              | Cons                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **A. IDE clone** (file tree, tabs, terminal)   | Familiar to developers.                                                                           | A common portfolio theme. Asks non-developers to explore before they see anything. |
| **B. Labels on the live page, one sheet each** | Clear without a click.                                                                            | No way to move between files.                                                      |
| **C. Labels first, then a workbench**          | The first screen is the page visitors already know; readers who want code get files, tabs, notes. | Two screens to design and build.                                                   |

**Where the source comes from**

| Option                                            | Pros                                                     | Cons                                                                          |
| ------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **D. Fetch from GitHub in the browser**           | No build step.                                           | A third-party request, rate limits, and code that can differ from the deploy. |
| **E. Highlight in the browser**                   | Simple server.                                           | Ships a highlighter to visitors.                                              |
| **F. Read and highlight at build, serve as JSON** | Always the deployed code. No highlighter in the browser. | A dev dependency (Shiki).                                                     |

**How a section maps to its file**

| Option                                        | Pros                                                  | Cons                                                                                      |
| --------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **G. Injected attributes or React internals** | Automatic for all JSX.                                | Dev tools do this in development only, or rely on React internals that aren't public API. |
| **H. An explicit registry and a wrapper**     | Works in production. Only listed files can be served. | Each new page adds an entry; a test enforces it.                                          |

## Decision

Adopt **C, F and H**.

- **One feature.** The toggle reads Human, Agent, Code. The HUD popover is dropped; ⌘. and the footer's "Under the hood" link open this view.
- **Drawing.** The page stays readable. Each section gets an outline, a label with its file name and line count ("Part 6 · ExperienceSection.tsx"), and its rendering fact on the right edge. "Part", because the pages already number their own figures "Fig.".
- **Workbench.** A label opens the source: parts, code, why it is that way, how it was made (what the AI agent wrote, what the author changed), proof (tests, history, GitHub). A facts row under the title carries the short version. It is drawn in the Drafting Table style, not as an editor skin.
- **Status strip.** This visit's Core Web Vitals, the build SHA and a link to the commit's checks. Uptime (ADR-0013), evidence index and agent traffic (ADR-0010) join it when their data exists.
- **Source route.** `/api/source/[part]` is prerendered. It reads only the files in the registry, and no path comes from the URL. Tokens are sent as data and rendered as text, never as HTML.
- **Notes** live in `content/source-notes.yaml` and point at a line by its exact text. A note that doesn't match exactly one line fails the tests and the build.
- **Only what we can prove.** The build follows each part's imports and names the client components it reaches, including those from packages (`next/link`, Base UI). A part with none reads "Server only · 0 KB client JS"; the rest read "Server component · client parts: …". No KB per part, because parts share chunks. The pull request that built a part and its size are written in the registry, since they never change. No "CI passed" claim, only the link.
- **Motion** stays inside the GV budget (B1–B8), as "M7 · Taken apart". Code, hero copy and page layout never animate; the outlines, leader lines and the sheet's frame do. Opening a part resizes a snapshot of its frame (a view transition), the one exception this view adds to B2, which allows only transform, opacity, clip-path and stroke-dashoffset.
- **One step down, no animation.** The title block sits above the hero, so entering Code from the very top of a page moves the page down once, by about 170px. Scrolled down, nothing moves.
- **Three options on every page.** The toggle lives in the shared header, so every page offers Code. At 768px the navigation folds into the menu, search keeps only its icon, and the revision and theme switch move into the menu.
- **Narrow screens.** From 768px up the rendering fact stands in the page's side margin. Below that it is the first line of the workbench's facts row, and the code comes before "How it was made".

## Consequences

**Positive**

- Visitors see the site's structure, decisions and tests from the page itself.
- The code shown is always the code deployed.
- Human view carries almost no extra cost: the workbench and the source load on first use.

**Negative / risks**

- **Public by design.** Listed files are readable from the site. They are already public in the repo, but config and env files must never be listed.
- **Notes need care.** Editing an annotated line breaks the build until its note is updated. That is the point, but it adds a step to refactors.
- **Three options** make the toggle wider (259px), so the header at 768px gives up its inline navigation.

**Follow-ups**

- A shareable link that opens the page in Code view.
- Chat citations of kind `code` (ADR-0010) can open the workbench at the cited line.
