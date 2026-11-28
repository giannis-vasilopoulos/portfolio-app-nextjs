# Graph Report - portfolio-app-nextjs  (2026-11-28)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 280 nodes · 419 edges · 21 communities (14 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.95)
- Token cost: 44,026 input · 29 output

## Graph Freshness
- Built from commit: `e70dc317`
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
- Loader and Layout
- Footer and Breakpoints
- NPM Scripts
- pnpm Workspace Config
- Lint-Staged Config
- Next.js Config
- Skills Index Schema
- Global Type Declarations
- PostCSS Config
- Architecture Decision Records
- Agent Docs and README

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 19 edges
2. `About()` - 12 edges
3. `Footer()` - 9 edges
4. `@emotion/styled` - 9 edges
5. `4. Claude Design prompts` - 9 edges
6. `next` - 9 edges
7. `updates` - 8 edges
8. `Fold()` - 7 edges
9. `react` - 7 edges
10. `scripts` - 6 edges

## Surprising Connections (you probably didn't know these)
- `1. Audit of the current site` --references--> `reportWebVitals()`  [INFERRED]
  docs/redesign/README.md → pages/_app.tsx
- `Home()` --calls--> `MainLayout()`  [EXTRACTED]
  pages/index.js → src/layouts/MainLayout.jsx
- `Home()` --calls--> `About()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/About/index.jsx
- `Home()` --calls--> `Fold()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/Fold/index.jsx
- `getStaticProps()` --calls--> `getFooter()`  [EXTRACTED]
  pages/index.js → src/lib/contentful.js

## Import Cycles
- None detected.

## Communities (21 total, 7 thin omitted)

### Community 0 - "Project Dependencies"
Cohesion: 0.07
Nodes (42): eslintConfig, devDependencies, @emotion/babel-plugin@^11.13.5, eslint@^9, eslint-config-next@16.2.6, eslint-config-prettier@^10.1.8, eslint-plugin-import@^2.32.0, eslint-plugin-jsx-a11y@^6.10.2 (+34 more)

### Community 1 - "TypeScript Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowJs, baseUrl, esModuleInterop, forceConsistentCasingInFileNames, ignoreDeprecations, incremental, isolatedModules (+13 more)

### Community 2 - "Home Fold Section"
Cohesion: 0.11
Nodes (25): @emotion/react@^11.14.0, facepaint@^1.2.1, react-bootstrap@^2.10.10, react-scroll@^1.9.3, Home(), @emotion/react, facepaint, react-bootstrap (+17 more)

### Community 3 - "About and Skills"
Cohesion: 0.19
Nodes (19): @emotion/styled@^11.14.1, @emotion/styled, ListItem, ListSkills, Skills(), AboutContainer, BioContainer, ColStyles (+11 more)

### Community 4 - "Portfolio Redesign Brief"
Cohesion: 0.09
Nodes (22): 1. Audit of the current site, 2. What the research says (2026), 3. Features to add (ranked by signal per effort), 4. Claude Design prompts, 5. Direction decision (2026-11-27), Craft details that read as "senior", How to run them, Portfolio redesign: audit, features, Claude Design prompts (+14 more)

### Community 5 - "Project Dependencies"
Cohesion: 0.06
Nodes (24): dependencies, bootstrap@^5.3.8, contentful@^11.12.2, cors@^2.8.6, @modelcontextprotocol/sdk@^1.29.0, next@16.2.6, react@19.2.6, react-dom@19.2.6 (+16 more)

### Community 6 - "Contentful Data Fetching"
Cohesion: 0.29
Nodes (12): getStaticProps(), client, getAllPostsWithSlug(), getClient(), getFooter(), getHome(), getMenu(), getPreviewPostBySlug() (+4 more)

### Community 7 - "Dependabot Config"
Cohesion: 0.15
Nodes (12): dependency-name, update-types, interval, updates, directory, ignore, labels, open-pull-requests-limit (+4 more)

### Community 8 - "Loader and Layout"
Cohesion: 0.26
Nodes (9): @next/third-parties@^16.2.6, prop-types@^15.8.1, @next/third-parties, prop-types, Loader(), AnimateDualRing, DualRing, LoaderContainer (+1 more)

### Community 9 - "Footer and Breakpoints"
Cohesion: 0.40
Nodes (9): react-intersection-observer@^10.0.3, react-intersection-observer, ContactContainer, CopyrightContainer, CopyrightText, SocialContainer, SocialList, VersionStyle (+1 more)

### Community 10 - "NPM Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, prepare, start

### Community 11 - "pnpm Workspace Config"
Cohesion: 0.40
Nodes (4): allowBuilds, sharp, unrs-resolver, packages

### Community 19 - "Architecture Decision Records"
Cohesion: 0.12
Nodes (15): ADR-0001: UI component strategy, shadcn/ui on Base UI with custom signature components, Consequences, Context, Decision, Options considered, ADR-0002: Toolchain and quality gates (oxlint, oxfmt, commitlint, pr-size, Vitest, Playwright), Consequences, Context (+7 more)

### Community 20 - "Agent Docs and README"
Cohesion: 0.33
Nodes (4): graphify knowledge graph, This is NOT the Next.js you know, AI-assisted workflow, Portfolio Website using Next.js, React, Emotion & Contentful

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Portfolio redesign: audit, features, Claude Design prompts` connect `Portfolio Redesign Brief` to `Architecture Decision Records`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Should `Project Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06553911205073996 - nodes in this community are weakly interconnected._
- **Why does `reportWebVitals()` connect `Portfolio Redesign Brief` to `Project Dependencies`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Home Fold Section` be split into smaller, more focused modules?**
  _Cohesion score 0.10685483870967742 - nodes in this community are weakly interconnected._
- **Should `Portfolio Redesign Brief` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Project Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06050420168067227 - nodes in this community are weakly interconnected._