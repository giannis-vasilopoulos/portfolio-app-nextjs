# Graph Report - portfolio-app-nextjs  (2026-11-28)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 286 nodes · 424 edges · 22 communities (14 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d81714e6`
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
- Package Dependencies
- NPM Scripts
- pnpm Workspace Config
- Lint-Staged Config
- Next.js Config
- Skills Index Schema
- Global Type Declarations
- PostCSS Config
- Graph Publishing Script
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
9. `scripts` - 7 edges
10. `react` - 7 edges

## Surprising Connections (you probably didn't know these)
- `1. Audit of the current site` --references--> `reportWebVitals()`  [INFERRED]
  docs/redesign/README.md → pages/_app.tsx
- `Home()` --calls--> `Fold()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/Fold/index.jsx
- `Home()` --calls--> `About()`  [EXTRACTED]
  pages/index.js → src/pageComponents/Home/About/index.jsx
- `Home()` --calls--> `MainLayout()`  [EXTRACTED]
  pages/index.js → src/layouts/MainLayout.jsx
- `getStaticProps()` --calls--> `getFooter()`  [EXTRACTED]
  pages/index.js → src/lib/contentful.js

## Import Cycles
- None detected.

## Communities (22 total, 8 thin omitted)

### Community 0 - "Project Dependencies"
Cohesion: 0.07
Nodes (42): eslintConfig, devDependencies, @emotion/babel-plugin@^11.13.5, eslint@^9, eslint-config-next@16.2.6, eslint-config-prettier@^10.1.8, eslint-plugin-import@^2.32.0, eslint-plugin-jsx-a11y@^6.10.2 (+34 more)

### Community 1 - "TypeScript Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowJs, baseUrl, esModuleInterop, forceConsistentCasingInFileNames, ignoreDeprecations, incremental, isolatedModules (+13 more)

### Community 2 - "Home Fold Section"
Cohesion: 0.13
Nodes (22): @emotion/react@^11.14.0, @emotion/styled@^11.14.1, react-scroll@^1.9.3, @emotion/react, @emotion/styled, react-scroll, AnimateDown, ArrowContainer (+14 more)

### Community 3 - "About and Skills"
Cohesion: 0.22
Nodes (17): ListItem, ListSkills, Skills(), AboutContainer, BioContainer, ColStyles, ImageBio, ImageBioContainer (+9 more)

### Community 4 - "Portfolio Redesign Brief"
Cohesion: 0.10
Nodes (20): 2. What the research says (2026), 3. Features to add (ranked by signal per effort), 4. Claude Design prompts, 5. Direction decision (2026-11-27), Craft details that read as "senior", How to run them, Portfolio redesign: audit, features, Claude Design prompts, Prompt 1: Brand directions (explore before locking) (+12 more)

### Community 5 - "Project Dependencies"
Cohesion: 0.09
Nodes (11): 1. Audit of the current site, bootstrap@^5.3.8, next@16.2.6, react@19.2.6, ResponseData, reportWebVitals(), MyDocument, config (+3 more)

### Community 6 - "Contentful Data Fetching"
Cohesion: 0.21
Nodes (15): contentful@^11.12.2, getStaticProps(), Home(), contentful, client, getAllPostsWithSlug(), getClient(), getFooter() (+7 more)

### Community 7 - "Dependabot Config"
Cohesion: 0.15
Nodes (12): dependency-name, update-types, interval, updates, directory, ignore, labels, open-pull-requests-limit (+4 more)

### Community 8 - "Loader and Layout"
Cohesion: 0.19
Nodes (16): @next/third-parties@^16.2.6, prop-types@^15.8.1, @next/third-parties, prop-types, ContactContainer, CopyrightContainer, CopyrightText, SocialContainer (+8 more)

### Community 9 - "Package Dependencies"
Cohesion: 0.11
Nodes (19): dependencies, cors@^2.8.6, facepaint@^1.2.1, @modelcontextprotocol/sdk@^1.29.0, react-bootstrap@^2.10.10, react-dom@19.2.6, react-intersection-observer@^10.0.3, sharp@^0.34.5 (+11 more)

### Community 10 - "NPM Scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, graph, lint, prepare, start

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
- **2 isolated node(s):** `ADR-0003`, `ADR-0003`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 105 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Portfolio redesign: audit, features, Claude Design prompts` connect `Portfolio Redesign Brief` to `Architecture Decision Records`, `Project Dependencies`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **What connects `ADR-0003`, `ADR-0003` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Project Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06553911205073996 - nodes in this community are weakly interconnected._
- **Why does `1. Audit of the current site` connect `Project Dependencies` to `Portfolio Redesign Brief`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Home Fold Section` be split into smaller, more focused modules?**
  _Cohesion score 0.12807881773399016 - nodes in this community are weakly interconnected._
- **Should `Portfolio Redesign Brief` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._