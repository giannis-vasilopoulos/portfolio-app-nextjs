# Graph Report - portfolio-app-nextjs  (2026-11-28)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 406 nodes · 534 edges · 26 communities (18 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 43,253 input · 17 output

## Graph Freshness
- Built from commit: `57b85b9d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Project Dependencies
- TypeScript Config
- Home Fold Section
- About and Skills
- Portfolio Redesign Brief
- Project Dependencies
- Contentful Data Fetching
- Dependabot Config
- CI Workflow Config
- Commitlint CI Workflow
- NPM Scripts
- pnpm Workspace Config
- Lint-Staged Config
- Next.js Config
- Skills Index Schema
- Global Type Declarations
- PostCSS Config
- PR Size CI Check
- Architecture Decision Records
- Agent Docs and README
- Oxlint Configuration
- Loader and Main Layout
- Oxfmt Formatter Config

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 18 edges
2. `About()` - 12 edges
3. `scripts` - 11 edges
4. `Footer()` - 9 edges
5. `paths` - 9 edges
6. `@emotion/styled` - 9 edges
7. `4. Claude Design prompts` - 9 edges
8. `next` - 9 edges
9. `updates` - 8 edges
10. `Fold()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Home()` --calls--> `MainLayout()`  [EXTRACTED]
  pages/index.js → src/layouts/MainLayout.jsx
- `Home()` --calls--> `About()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/About/index.jsx
- `Home()` --calls--> `Fold()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/Fold/index.jsx
- `getStaticProps()` --calls--> `getFooter()`  [EXTRACTED]
  pages/index.js → src/lib/contentful.js
- `getStaticProps()` --calls--> `getHome()`  [EXTRACTED]
  pages/index.js → src/lib/contentful.js

## Import Cycles
- None detected.

## Communities (26 total, 8 thin omitted)

### Community 0 - "Project Dependencies"
Cohesion: 0.06
Nodes (50): dependencies, contentful@^11.12.10, facepaint@^1.2.1, @modelcontextprotocol/sdk@^1.32.2, @next/third-parties@^16.4.6, prop-types@^15.8.1, react-dom@19.3.1, react-intersection-observer@^10.0.3 (+42 more)

### Community 1 - "TypeScript Config"
Cohesion: 0.07
Nodes (28): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+20 more)

### Community 2 - "Home Fold Section"
Cohesion: 0.12
Nodes (23): @emotion/styled@^11.14.1, react-bootstrap@^2.10.10, react-scroll@^1.9.3, Home(), @emotion/styled, react-bootstrap, react-scroll, AnimateDown (+15 more)

### Community 3 - "About and Skills"
Cohesion: 0.22
Nodes (17): ListItem, ListSkills, Skills(), AboutContainer, BioContainer, ColStyles, ImageBio, ImageBioContainer (+9 more)

### Community 4 - "Portfolio Redesign Brief"
Cohesion: 0.10
Nodes (21): 1. Audit of the current site, 2. What the research says (2026), 3. Features to add (ranked by signal per effort), 4. Claude Design prompts, 5. Direction decision (2026-11-27), Craft details that read as "senior", How to run them, Portfolio redesign: audit, features, Claude Design prompts (+13 more)

### Community 5 - "Project Dependencies"
Cohesion: 0.10
Nodes (9): bootstrap@^5.3.9, next@16.4.6, react@19.3.1, ResponseData, MyDocument, config, bootstrap, next (+1 more)

### Community 6 - "Contentful Data Fetching"
Cohesion: 0.29
Nodes (12): getStaticProps(), client, getAllPostsWithSlug(), getClient(), getFooter(), getHome(), getMenu(), getPreviewPostBySlug() (+4 more)

### Community 7 - "Dependabot Config"
Cohesion: 0.12
Nodes (16): patterns, actions, minor-and-patch, dependency-name, update-types, update-types, interval, updates (+8 more)

### Community 8 - "CI Workflow Config"
Cohesion: 0.07
Nodes (30): name, runs-on, steps, concurrency, cancel-in-progress, group, CONTENTFUL_ACCESS_TOKEN, CONTENTFUL_PREVIEW_ACCESS_TOKEN (+22 more)

### Community 9 - "Commitlint CI Workflow"
Cohesion: 0.09
Nodes (21): runs-on, steps, BASE_SHA, HEAD_SHA, PR_TITLE, jobs, commitlint, name (+13 more)

### Community 10 - "NPM Scripts"
Cohesion: 0.18
Nodes (11): scripts, build, dev, format, format:check, graph, lint, lint:fix (+3 more)

### Community 11 - "pnpm Workspace Config"
Cohesion: 0.40
Nodes (4): allowBuilds, sharp, unrs-resolver, packages

### Community 18 - "PR Size CI Check"
Cohesion: 0.08
Nodes (24): concurrency, cancel-in-progress, group, EXCLUDE, GH_TOKEN, LIMIT, OVERRIDE, PR (+16 more)

### Community 19 - "Architecture Decision Records"
Cohesion: 0.09
Nodes (20): ADR-0001: UI component strategy, shadcn/ui on Base UI with custom signature components, Consequences, Context, Decision, Options considered, ADR-0002: Toolchain and quality gates (oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright), Consequences, Context (+12 more)

### Community 20 - "Agent Docs and README"
Cohesion: 0.33
Nodes (4): graphify knowledge graph, This is NOT the Next.js you know, AI-assisted workflow, Portfolio Website using Next.js, React, Emotion & Contentful

### Community 21 - "Oxlint Configuration"
Cohesion: 0.10
Nodes (20): categories, correctness, perf, suspicious, env, browser, es2024, node (+12 more)

### Community 24 - "Loader and Main Layout"
Cohesion: 0.22
Nodes (14): @emotion/react@^11.14.0, @emotion/react, ContactContainer, CopyrightContainer, CopyrightText, SocialContainer, SocialList, VersionStyle (+6 more)

### Community 25 - "Oxfmt Formatter Config"
Cohesion: 0.10
Nodes (19): arrowParens, bracketSameLine, bracketSpacing, endOfLine, ignorePatterns, jsxSingleQuote, printWidth, quoteProps (+11 more)

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Project Dependencies` to `Project Dependencies`, `Loader and Main Layout`, `Home Fold Section`, `About and Skills`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Project Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05568627450980392 - nodes in this community are weakly interconnected._
- **Why does `@emotion/styled` connect `Home Fold Section` to `Project Dependencies`, `Loader and Main Layout`, `About and Skills`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `NPM Scripts` to `Project Dependencies`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `Home Fold Section` be split into smaller, more focused modules?**
  _Cohesion score 0.11954022988505747 - nodes in this community are weakly interconnected._
- **Should `Portfolio Redesign Brief` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._