# Portfolio redesign: audit, features, Claude Design prompts

Date: 2026-11-26 · Prod: https://giannis-vasilopoulos.com/ · Screenshots: [screenshots/](screenshots/)

---

## 1. Audit of the current site

| #   | Issue                                                                                                                                                                                                                    | Evidence                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| 1   | **Horizontal overflow (~650px on desktop)**: the About columns slide in from off-screen, so the page is wider than the viewport.                                                                                         | `screenshots/desktop.png` (rendered 2088px wide at a 1440px viewport) |
| 2   | **About and Tools content stays invisible until JS observers fire**: blank in full-page captures and for crawlers/no-JS users. On mobile, the bio is cut off on the left.                                                | `screenshots/mobile.png`                                              |
| 3   | **Empty blue block** where the contact/footer section should be.                                                                                                                                                         | both screenshots                                                      |
| 4   | **Cookie banner covers the hero** on first paint (Cookiebot plus GTM, shown in Greek).                                                                                                                                   | `screenshots/hero.png`                                                |
| 5   | **Dead analytics**: `reportWebVitals` posts to Universal Analytics (`UA-148440679-1`), which Google has shut down.                                                                                                       | [pages/\_app.tsx:6](../../pages/_app.tsx#L6)                          |
| 6   | **Hero has no CTA, no proof and no personality**: flat brown background, 4 logos and a scroll arrow.                                                                                                                     | `hero.png`                                                            |
| 7   | **Skill "progress bars"**: a dated pattern that reads as junior and says nothing measurable.                                                                                                                             | [Skills](../../src/components/Skills/index.jsx)                       |
| 8   | **No work, case studies, writing or AI**. The "Tools I use" list (Docker, git, Postman, PhpStorm, VS Code) has no AI tooling at all.                                                                                     |                                                                       |
| 9   | **Agent-facing content is stale and duplicated**: the markdown response in [proxy.ts](../../proxy.ts) says "Software Engineer" and lists different skills than the site; the WebMCP summary is hard-coded in `_app.tsx`. |                                                                       |
| 10  | **`/api/mcp` is a stub**: it returns `"MCP server running"` and exposes no tools, while `server-card.json` advertises it.                                                                                                | [pages/api/mcp.ts](../../pages/api/mcp.ts)                            |
| 11  | **Stack debt**: Pages Router, Bootstrap, Emotion (the Next 16 docs list it as not supporting Server Components), `react-scroll`, `react-intersection-observer`, `prop-types`, `facepaint`, and mixed JS/TS.              | `package.json`                                                        |

**Already good, so build on it:** WebMCP (`navigator.modelContext`), `.well-known` agent-skills, the MCP server card, the api-catalog and markdown content negotiation. Few portfolios have this. It just needs to be real, consistent and _visible_.

---

## 2. What the research says (2026)

- Hiring managers favour **fast, clean, minimal, dark-first** sites. They penalise scroll-jacking and loaders longer than ~1s. The site itself is the proof: target Lighthouse 95+ and good Core Web Vitals.
- For senior and architect roles: **3 deep case studies** with trade-offs, ownership and before/after metrics beat a gallery. A **design system or component library** and **accessibility** are strong differentiators.
- Being open about AI is now expected. Name the tools and show _how_ they fit your workflow.
- AI-native portfolios: **llms.txt** (low effort, high value), a **read-only MCP server** (`get_profile`, `get_experience`, `get_cv`), **WebMCP** tools, and a grounded **"chat with my CV"** that refuses to answer what isn't in the source.
- Modern CSS is the craft signal. Baseline or near-Baseline now: **view transitions** (same- and cross-document), **scroll-driven and scroll-triggered animations** (Chrome 145+), **anchor positioning** (still being hardened in Interop 2026), container queries, `@starting-style`, Popover API, OKLCH and `light-dark()`. Spring and gesture motion still needs JS (Motion or GSAP).

Sources: [GreatFrontEnd](https://www.greatfrontend.com/blog/frontend-developer-portfolio) · [Envato portfolio trends](https://elements.envato.com/learn/portfolio-trends) · [frontscope](https://www.frontscope.dev/blog/how-to-build-frontend-portfolio-2026/) · [thetailorcv](https://thetailorcv.com/blog/frontend-developer-portfolio) · [RemoteWorks](https://remoteworks.pro/blog/portfolio-design-trends-2026) · [MCP + llms.txt portfolio](https://dev.to/franprzdev/i-made-my-portfolio-answer-ai-assistants-directly-mcp-llmstxt-heres-the-setup-445c) · [WebMCP personal site](https://dev.to/aws/making-my-personal-website-callable-for-ai-agents-with-webmcp-38aj) · [WebMCP guide](https://sreenathmenon.com/blog/2026-08-04-webmcp-teaching-websites-to-talk-to-ai-agents/) · [Chrome scroll-triggered animations](https://developer.chrome.com/blog/scroll-triggered-animations) · [modern-css 2026](https://modern-css.com/whats-new-in-css-2026/) · [Claude Design launch](https://www.anthropic.com/news/claude-design-anthropic-labs) · [Claude Design get started](https://support.claude.com/en/articles/14604416-get-started-with-claude-design) · [Claude Design design systems](https://support.claude.com/en/articles/14604397-set-up-your-design-system-in-claude-design)

---

## 3. Features to add (ranked by signal per effort)

### Tier 1: signature AI features (the "wow, they really do AI" layer)

1. **"Ask Giannis" agent (⌘K or a floating dock)**
   - Streams answers grounded only in your CV, case studies and posts, with **citations** that link to the exact section.
   - **Generative UI**: answers render real components (project cards, a timeline, a tech-stack chip list), not just text.
   - Tool calls: `book_call` (Cal.com), `download_cv`, `open_case_study`.
   - Suggested prompts: _"What's his React architecture experience?"_, _"Has he led a design system?"_
   - Engineering signals to show: rate limiting, a cost cap, refusal outside scope, eval tests, and a "how this works" drawer showing the system prompt and retrieval hits.
   - Stack: Claude (`claude-haiku-5-5` for chat, `claude-sonnet-5-5` for JD analysis) through a Next route handler.
2. **"Paste a job description → fit report"**
   - Maps each requirement to evidence (project, metric, link), flags honest gaps and generates a tailored one-page CV PDF.
   - The most recruiter-useful AI feature you can build.
3. **Make the agent layer real and visible**
   - Implement `/api/mcp` with `@modelcontextprotocol/server` ([ADR-0014](../adr/0014-mcp-server-sdk-v2.md)) over Streamable HTTP. Tools: `get_profile`, `get_experience`, `search_projects`, `get_case_study`, `get_cv`.
   - An **"Add me to your AI"** section with copy buttons: `claude mcp add giannis https://giannis-vasilopoulos.com/api/mcp`, plus Cursor and ChatGPT config.
   - Generate `llms.txt` and `llms-full.txt`, the markdown negotiation, WebMCP tools and the MCP from **one content source**, so they never drift again.
4. **Human ⇄ Agent view toggle**
   - A switch in the header morphs the page (with a view transition) into what an agent sees: the markdown, the JSON-LD, the WebMCP tool list and the MCP manifest.
   - Very eye-catching, and it explains AI-native web design in one click.
5. **"How I build with AI" page (`/workflow`)**
   - One loop with two ends: the same method alone and in a team. Solo starts from an idea and a design canvas; a team starts from a ticket. The middle is shared. Four stamps show where a person decides.
   - One real PR from plan to lesson, including what QA failed after the visual check passed.
   - A gate picker (riskier change, more checks), what the agent does in a team, how a repeated miss becomes a rule or a hook, and the toolbox with links to the public files.
   - Readable by agents too: markdown, `llms.txt` and a `get_workflow` MCP tool. A short section on Home links to it.
   - Later, when their data exists: "By the numbers" (Prompt 9), "Ask how this site was built" (Prompt 8), "Caught in review" (Prompt 4b).
   - Design: Prompt 11, which replaces the `/WORKFLOW` block of Prompt 4.
6. **On-device AI demo**
   - Chrome built-in AI (Summarizer and Prompt API) gives a "TL;DR this case study" button that runs locally.
   - Feature-detect it and fall back to the server. This shows you know the platform's AI too, not just APIs.

### Tier 2: frontend-architect proof

7. **3 deep case studies**
   - Template: problem → constraints → architecture diagram → decisions (link the ADRs) → trade-offs → results with numbers → what I'd change.
   - Shared-element view transition from card to hero.
8. **Public design system at `/system`**
   - Shows the live tokens, components and a11y notes, all generated from the same token source the site uses.
   - **AI theme generator**: type a vibe and Claude returns a token set. Validate it for WCAG contrast in code and apply it live through CSS variables. One feature that shows design systems, AI and correctness together.
9. **"Under the hood": the Code view (third option of the view toggle, ⌘. and a footer link)**, see [ADR-0015](../adr/0015-under-the-hood-code-view.md)
   - Takes the live page apart: each section gets an outline and a label with its file name. A label opens a workbench with the deployed source, notes on why it is built that way, and links to its tests, history and GitHub.
   - A status strip shows this visit's Core Web Vitals, the commit SHA and a link to its CI checks. Uptime, evidence index and agent traffic join when their data exists.
   - Replaces the separate HUD popover planned earlier.
10. **Command palette (⌘K)**: navigation, theme, copy email, agent view. If nothing matches, the query falls through to "Ask Giannis".
11. **Labs (`/playground`, the route you already started)**: small polished experiments such as a WebGPU or shader hero, an anchor-positioning tooltip, a scroll-driven timeline and the view-transition gallery. Each one has "why this matters" and a source link.
12. **Writing (MDX)**, with "Ask about this post" and auto-generated OG images (`next/og`).
13. **Now / live signals**: what you're building right now, a GitHub activity graph and the latest PR merged.

### Craft details that read as "senior"

- Motion follows meaning: view transitions between routes and scroll-driven reveals in **CSS** instead of JS observers. Respect `prefers-reduced-motion`.
- OKLCH tokens, `light-dark()`, a system/light/dark switcher, container-query components, Popover API menus and fluid type with `clamp()`.
- Zero layout shift, no splash loader, no cookie wall. Switch to cookieless analytics so the banner can go.
- A11y: skip link, visible focus rings, landmarks, an axe check in CI. Put an accessibility statement in the footer.

### Refactor and architecture (each of these deserves an ADR)

| Decision                    | Recommendation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Router                      | Migrate Pages → **App Router (RSC)** route by route, starting from `/playground`. Use `experimental.viewTransition` and React `<ViewTransition>`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Styling and components      | Drop Bootstrap and Emotion → **Tailwind v4 `@theme` tokens + shadcn/ui on Base UI** (`shadcn init -b base`). Use shadcn for commodity UI (dialog, menu, popover, tooltip, toast, tabs, command, sheet), fully re-themed through GV tokens. Build signature components (ChatDock, Agent View, Code view, case-study hero, MetricStat, timeline) directly on `@base-ui/react` or from scratch. No runtime CSS-in-JS. See [ADR-0001](../adr/0001-ui-component-strategy.md).                                                                                                                                                                                                                                                                                                                                                                                        |
| Content                     | Either keep Contentful with generated types, or move to **MDX in the repo**. Git-as-CMS is a single source for the site, llms.txt, MCP and RAG, and it is AI-editable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| AI                          | Route handlers calling Claude, with a rate limiter, a spend cap and an eval suite for the chat.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Toolchain and quality gates | **oxlint** (type-aware via `oxlint-tsgolint`; react, nextjs, jsx-a11y, import, vitest plugins) and **oxfmt** (built-in Tailwind class sorting incl. `cn`) replace ESLint and Prettier. **commitlint** (Conventional Commits) runs in husky and CI. Git hooks also run gitleaks, typecheck, related tests, actionlint and zizmor before a commit, and knip and all tests before a push. CI repeats them and adds GitGuardian (ADR-0002, amendment of 2026-12-13). A **pr-size** CI check enforces ≤200 changed lines (additions + deletions) (`size/override` label to bypass). **Vitest** covers units, hooks and AI route handlers (with a mocked model); **Playwright** covers e2e, visual snapshots and axe a11y. Also Lighthouse CI budgets, TS strict, and `next-devtools-mcp` in `.mcp.json`. See [ADR-0002](../adr/0002-toolchain-and-quality-gates.md). |
| Analytics                   | Remove the dead UA beacon. Use cookieless analytics plus real-user Web Vitals so you can drop Cookiebot.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

Rollout (≤200 counted lines per PR; updated 2026-12-28, see ADRs 0004–0006 and 0015): quick fixes on the live site (robots policy) → foundation (ADRs, Vitest + Playwright, GV tokens + fonts, shadcn init, App Router shell with metadata, robots and sitemap) → content (MDX via content-collections) → analytics (PostHog cookieless, drop GTM/Cookiebot) → home on App Router (legacy deps deleted) → agent layer (llms.txt, CV, real MCP, Agent View) → first case study → /workflow (Prompt 11) → Under the hood (ADR-0015) → other case studies → Ask Giannis → /system, writing, ⌘K, labs.

---

## 4. Claude Design prompts

### How to run them

- Run them in order, each as its own chat in Claude Design (claude.ai, Design).
- Note: the standalone `claude.ai/design` closes on **Dec 14, 2026**. Work inside Claude, or move any existing systems first.
- **Don't build the design system from the current codebase.** Its source is Bootstrap and Emotion with no tokens, and Claude Design is "only as good as its source". Build it from a brand brief (Prompt 1), then sync it back into code with `/design-sync` once the tokens land in Tailwind.
- **Upload with Prompt 1:**
  - `docs/redesign/screenshots/*.png`, labelled as "current site, what to move away from"
  - your headshot and any logo or monogram
  - 2–3 screenshots of sites whose feel you like
- Use the **web capture** tool on https://giannis-vasilopoulos.com/ for content reference.
- Fill in the `[brackets]` before pasting. Don't let it invent employers or metrics.
- Iterate with specific feedback (for example "tighten card padding to 20px", not "looks off"). Use inline comments for component fixes, ask for 2–3 variations when unsure, and say _"Save what we have and try a completely different approach"_ to branch, since there is no version history.

---

### Prompt 1: Brand directions (explore before locking)

```
I'm redesigning my personal portfolio. Before building a design system, give me 3 distinct visual directions so I can choose one.

WHO I AM
- Giannis Vasilopoulos, Senior Frontend Engineer / Frontend Architect, ~10 years (since 2016). Currently [ROLE @ COMPANY].
- Core: React, Next.js (App Router/RSC), TypeScript, design systems, performance, accessibility. Full-stack capable (Node, GraphQL, REST).
- Daily toolbelt: Claude Code, oxlint + oxfmt, Vitest, Playwright, commitlint, PR-size CI gates, GitHub Actions.
- Differentiator: AI-native engineer. I run an agentic workflow with Claude Code (custom skills, hooks, automated review, ADRs, small-PR discipline) and my site itself is agent-readable (MCP server, WebMCP, llms.txt).

AUDIENCE
Hiring managers, CTOs and senior engineers at product companies, plus AI agents/recruiter tools that read my site. They skim in 10 seconds and must leave thinking: "precise, senior, ships, ahead of the curve".

PERSONALITY
Precise, calm, technical, confident, a bit playful in the details. Think "engineering instrument", not "agency showreel". No generic purple-gradient AI look, no glassmorphism overload, no stock 3D blobs.

ATTACHED
- Screenshots of my CURRENT site: this is what I'm moving away from (flat, dated, Bootstrap-y, skill progress bars).
- My photo [+ logo/monogram if any].
- Reference sites I like: [list + what I like about each].

FOR EACH DIRECTION show:
1. Name + one-line concept.
2. Color: dark-first palette + light mode, defined in OKLCH, one signature accent, neutrals with a slight hue tint.
3. Typography pairing: a display face, a UI sans, a mono (code is part of the brand). Use only free/Google-hostable fonts.
4. A homepage hero mock at desktop (1440) and mobile (390).
5. One component sample: a project card + a primary/secondary button + a code block.
6. Motion personality in one sentence.

Make the three meaningfully different (e.g. "terminal-precise editorial", "warm technical paper", "dark instrument panel"). Check WCAG AA contrast for every text/background pair you propose.
```

### Prompt 2: Design system and tokens (after choosing a direction)

```
Go with direction [N] and turn it into a complete, reusable design system named "GV System". It will be implemented in Next.js 16 + Tailwind CSS v4 (tokens via @theme as CSS custom properties), so structure it that way.

TOKEN ARCHITECTURE (3 tiers)
1. Primitive: raw scales. Color ramps in OKLCH (neutral 0–1000 tinted toward the accent hue, accent, plus success/warning/danger/info), spacing on a 4px base, radius, border widths, shadows/elevation (subtle, dark-mode aware), blur, z-index, durations, easings, breakpoints.
2. Semantic: what UI code uses. bg/surface/surface-raised/overlay, fg/fg-muted/fg-subtle, border/border-strong, accent/accent-fg, focus-ring, success/warning/danger, code-bg, selection. Every semantic token has a light AND dark value (use light-dark()).
3. Component: button, input, card, badge, tooltip, dialog, chat bubble, code block, kbd.

TYPOGRAPHY
Fluid type scale with clamp() (min 390px, max 1440px viewport): display-2xl … caption, plus mono sizes. Define line-height, letter-spacing, weight per step. Max line length 68ch for prose.

NAMING
kebab-case, Tailwind-v4 friendly: --color-*, --font-*, --text-*, --spacing-*, --radius-*, --shadow-*, --ease-*, --duration-*.

MOTION
Durations (instant/fast/base/slow), easings (standard, emphasized, spring-like via linear()), rules for enter/exit, view-transition defaults, and the prefers-reduced-motion fallback for each.

ACCESSIBILITY RULES
AA minimum (AAA for body text if possible), focus ring spec (2px, offset, visible on every surface), minimum hit target 44px, color is never the only signal.

DELIVERABLES on the canvas
- A "Tokens" page documenting every tier with swatches, contrast ratios, and type specimens in light + dark.
- Code blocks I can copy: (a) a Tailwind v4 `@theme` + `:root` / `.dark` CSS file, (b) the same tokens as W3C DTCG JSON (tokens.json).
- Do/Don't examples for color and type usage.
```

### Prompt 3: Component library

```
Using GV System, design the component library as a documented page (light + dark side by side, all states: default, hover, focus-visible, active, disabled, loading, error).

Foundations: Container, Section, Grid, Stack, Divider, Prose (MDX typography).
Actions: Button (primary, secondary, ghost, link; sm/md/lg; icon-only), CopyButton (with "copied" state), Kbd.
Navigation: Header (sticky, condensed on scroll), mobile menu (Popover-based), Breadcrumb, footer, Skip link, Command palette (⌘K) with groups: Navigate, Actions, Ask AI.
Content: ProjectCard, CaseStudyHero, MetricStat (big number + label + delta), Timeline (experience), TechChip/Badge, Quote/Testimonial, CodeBlock (filename tab, copy, line highlight), Callout, ArchitectureDiagram frame, ADR card.
AI components:
- ChatDock: collapsed pill → expanded panel; message bubbles (user/assistant), streaming state with cursor, citation chips linking to sources, inline generative-UI cards (project card, timeline snippet inside a reply), suggested-prompt chips, error/rate-limited state, "how this works" disclosure.
- JD Fit Report: requirement rows → evidence (link + metric) → match strength (not color-only), gap rows, "Download tailored CV" action.
- Agent View toggle (Human ⇄ Agent) and the Agent View panel showing markdown, JSON-LD, MCP tool list with copy buttons.
- "Add me to your AI" install block: tabs for Claude Code / Claude Desktop / Cursor / ChatGPT with copy-able config.
Utilities: Tooltip (anchor-positioned), Dialog, Toast, Skeleton, ThemeSwitcher (system/light/dark), Under-the-hood HUD panel (Web Vitals gauges, render strategy per section, commit SHA, deploy time).

Annotate each component with: tokens used, keyboard behavior, ARIA pattern, and responsive behavior (container-query based where useful).

IMPLEMENTATION TARGET
Implementation: shadcn/ui (Base UI flavor) + Tailwind v4.
- Commodity components (Button, Dialog, Popover, Menu, Tooltip, Toast, Tabs, Sheet, Command for ⌘K) will come from shadcn and be re-themed. Design them so they clearly do NOT look like default shadcn: our own radius, borders, shadows, focus ring, motion and type.
- Map GV semantic tokens onto shadcn's CSS variable names (--background, --foreground, --card, --popover, --primary, --primary-foreground, --secondary, --muted, --muted-foreground, --accent, --destructive, --border, --input, --ring, --radius). Include this mapping table on the Tokens page.
- Signature components (ChatDock, JD Fit Report, Agent View, install block, HUD, CaseStudyHero, MetricStat, Timeline) are custom. Mark them "custom" on the canvas.
- Specify interactive states in terms of Base UI data attributes: data-highlighted, data-pressed, data-disabled, data-open, and enter/exit animations via data-starting-style / data-ending-style. Popups scale from --transform-origin.
```

### Prompt 4: Full site redesign

The `/WORKFLOW` block is superseded by Prompt 11 (2026-12-28): it mixed the solo and the team setup.

```
Redesign my whole portfolio with GV System and the component library. High fidelity, desktop 1440 + mobile 390 for every page, dark mode primary with light mode for Home.

SITEMAP
1. Home
2. Work (index) + Case study template (fill one with [PROJECT])
3. How I build with AI (/workflow)
4. Labs (/playground)
5. Design System (/system), public showcase of GV System
6. Writing (index + article)
7. About + Now
8. Contact (inside footer + /contact)
Global: Header, ⌘K palette, ChatDock, Agent View toggle, Footer, 404.

HOME, in this order, each section earns its place:
- Hero: name, one-line positioning ("Senior Frontend Engineer & architect building fast, accessible, AI-native products"), 2 CTAs (View work / Ask my AI), a subtle live element (e.g. an animated agent-terminal line or a token-driven generative pattern, not a gimmick), availability status.
- Proof strip: 3–4 MetricStats from real outcomes: [e.g. "LCP −48% on X", "Design system adopted by N teams", "10 yrs"].
- Selected work: 3 ProjectCards → case studies.
- AI-native section: "This site talks to agents". Agent View toggle demo, MCP install block, link to /workflow.
- How I work: 4–5 principles (architecture, performance budgets, a11y, small PRs, AI-assisted review) as a compact grid.
- Experience timeline (concise) + logos [companies].
- Writing (latest 3) + Labs teaser.
- Contact CTA (email copy button, LinkedIn, GitHub, book a call).
No skill progress bars. No tech-logo walls. Tech appears as chips inside real work.

CASE STUDY TEMPLATE
Hero (shared-element transition from card) → TL;DR + role + team + timeline → Problem → Constraints → Architecture diagram → Key decisions (ADR cards) → Trade-offs → Results (MetricStats with before/after) → What I'd do differently → Next case study. Include an "Ask about this project" prompt that opens ChatDock pre-filled.

/WORKFLOW
Title: "How I build with AI". Drawn as a drafting sheet: "Fig. W — the loop".

A) THE LOOP: an interactive ArchitectureDiagram of 9 stages. Each node expands to a SpecSheet (what / tool / why) + a short CodeBlock snippet:
1. Ticket: a ticket is mapped onto the codebase (the ask, boundaries, PR slices) via an issue-tracker MCP.
2. Plan: plan mode, saved as numbered plan files; stress-tested by a "grilling" skill. ADR offered when a decision is hard to reverse, surprising, and picked over a real alternative.
3. Slice: ≤200 changed lines per PR (tests, docs, lock files excluded), enforced by a CI pr-size gate; bigger work ships as stacked PRs (gh stack).
4. Implement: "ponytail" mode (smallest change that fully works); a graphify knowledge graph answers codebase questions before raw search; Context7 for version-matched docs.
5. Review (automatic): a Stop hook blocks until /ponytail-review and /code-review medium run on the changed files; asks before escalating to high on critical paths. Findings reported, never auto-fixed.
6. Perf: /perf-check on every src/ diff.
7. PR prep: /pr-size, /pr (CI-linted title + description), /small-commits (Conventional Commits).
8. Ship: I commit, then stacked PRs are submitted and synced.
9. Feedback: /pr-review (and a parallel-agent variant for large PRs) for others' PRs; /pr-feedback to triage comments on mine.
Mark human checkpoints on the diagram with a distinct annotation: "I approve the plan", "I commit", "I choose what to fix". The message: AI accelerates, I stay accountable.

B) THE STACK: a layered diagram (bottom → top) with counts, each layer expandable:
Global rules (CLAUDE.md: concise, TS-first, comment the decision, docs-first) → Skills (graphify, grilling, diagnosing-bugs, domain-modeling, security-audit, context7) → Commands (/jira, /pr-size, /pr, /small-commits, /pr-review, /pr-review-large, /pr-feedback, /dependabot-prs) → Hooks (graphify guard, review gate) → MCP servers (Context7, Chrome DevTools, issue tracker) → Memory (one fact per file, indexed) → Plugins (ponytail; my own pr-size status-line meter).

C) GATES: quality gates as a checklist band in three layers: pre-commit (gitleaks, oxlint + oxfmt, typecheck, related tests, actionlint + zizmor), pre-push (knip, all tests), CI (commitlint, pr-size, Vitest, Playwright e2e/visual/axe, Workflow lint, GitGuardian, Lighthouse budgets). Same gates for AI and human code.

D) RESULTS: MetricStats [e.g. median PR size, review findings caught pre-PR, cycle time] + links to my open-source skills/plugins + "Copy my setup" CTA.

New components if missing from the library: PipelineStage, HumanCheckpoint annotation, LayerStack, CommandReference table (command / does / args).
Keep it public-safe: no employer, client, repo or ticket names.

MOTION SPEC (annotate on the canvas)
- Route changes: view transitions, shared elements for card → case-study hero.
- Section reveals: CSS scroll-driven animations (animation-timeline: view()), short (≤300ms feel), nothing blocks reading, all disabled under prefers-reduced-motion.
- No splash loader, no scroll-jacking, no cookie wall.

CONSTRAINTS
- Performance first: hero must be LCP-friendly (text-first, no video/3D above the fold on mobile).
- Content placeholders must be clearly marked [like this]. Do not invent employers, clients or numbers.
- Every page: semantic landmarks, visible focus, AA contrast.
Show me Home first, then wait for my feedback before doing the rest.
```

### Prompt 5: Ask Giannis and JD Fit flows (interaction states)

```
Design the end-to-end flows for my two AI features as clickable prototypes (desktop + mobile).

A) Ask Giannis (ChatDock)
States: collapsed pill (with ⌘K hint) → open empty state with 4 suggested prompts → user message → streaming answer with citation chips → answer containing a generative-UI ProjectCard and a mini Timeline → follow-up suggestions → "I don't have that information. Here's how to contact Giannis" refusal → rate-limited state → network error with retry. Also: a "Stop generating" control while streaming; "Retry" / "Regenerate" on every answer; tool-call step indicators ("Searching case studies…", "Opening project…") with their results collapsed beneath; a slow-first-token hint after ~2s; sourced vs inferred statements visually distinct; a "Download CV" tool result card. Include the "How this works" drawer: model, retrieval sources hit, system-prompt summary, privacy note (no data stored).

B) Job Description → Fit Report
Paste/upload JD → analyzing (show the steps as they happen: parsing requirements, matching evidence) → report: overall summary, requirement rows with evidence links + strength indicator (icon + text, not color only), honest gaps, "Download tailored CV (PDF)" and "Book a call" CTAs → share-link state.

Keep it calm and trustworthy: it should feel like a precise tool, not a chatbot toy.
```

### Prompt 6: Critique pass (run after Prompt 4)

```
Review every page you designed as a skeptical design lead and a WCAG auditor:
1. Contrast failures (list token pairs + ratios), focus visibility, hit targets, heading order.
2. Visual hierarchy: what does a hiring manager see in the first 5 seconds of each page? Is the CTA obvious?
3. Consistency: any value not coming from GV System tokens? List and fix.
4. Mobile: overflow risks, tap targets, thumb reach for ChatDock.
5. Performance risks: heavy imagery, effects that would hurt LCP/INP/CLS.
Fix the issues in place and give me a changelog.
```

### Prompt 7: Handoff to Claude Code

Use **Export → "Send to local coding agent"** and add this instruction:

```
Implement this design in my existing repo (Next.js 16.2 App Router, React 19.2, Tailwind CSS v4, TypeScript). Read AGENTS.md and the bundled Next docs in node_modules/next/dist/docs first.
- Tokens: create app/styles/tokens.css from the GV System @theme export. No hard-coded colors/spacing anywhere.
- No Bootstrap, no Emotion, no runtime CSS-in-JS. Follow docs/adr/0001-ui-component-strategy.md: commodity UI via `npx shadcn@latest init -b base` + `shadcn add` into components/ui/*, re-themed by mapping GV tokens onto shadcn's CSS variables (never leave default shadcn styling); signature components (ChatDock, Agent View, HUD, CaseStudyHero, MetricStat, Timeline) built in components/signature/* directly on @base-ui/react. The shadcn CLI output goes in its own PR (size/override), and the re-theme goes in the next PR. Server Components by default; "use client" only for interactive islands (ChatDock, ⌘K, ThemeSwitcher, HUD).
- Tooling per docs/adr/0002-toolchain-and-quality-gates.md: code must pass oxlint (type-aware) and oxfmt; commits follow Conventional Commits (commitlint). Add Vitest tests for logic/hooks/route handlers and Playwright tests (incl. axe) for each new page or flow.
- View transitions via experimental.viewTransition + React <ViewTransition>; reveals via CSS scroll-driven animations with prefers-reduced-motion fallbacks.
- Build under /playground first; do not touch the live Pages Router home until the new home is approved.
- Follow my PR rule: propose a split into ≤200-line stacked PRs (tokens → layout shell → components → home sections → case study template …) and wait for my approval before writing code.
```

After the tokens are merged, run `/design-sync` from Claude Code so Claude Design's GV System tracks the real code tokens from then on.

---

## 5. Direction decision (2026-11-27)

**Chosen: B "Drafting Table"**, borrowing from A and C:

- **B (base):** the architect metaphor (blueprints, figure labels, footnotes, title block) fits ADRs, diagrams and small PRs. It is the most distinctive and warm of the three.
- **From A:** the copyable `$ curl …/llms.txt` hero line.
- **From C:** your **name as the hero headline**. C's readout UI (status dots, agent interface table, "since 2016" stat) is used **only** in the Agent View, the HUD and the "Add me to your AI" block, restyled as B spec sheets.
- **Rejected:** A's italic serif plus orange accent (the current default look for designer portfolios), and C's site-wide caps-and-LED look (noisy, and will date fast).

### Prompt 1b: Lock direction B (paste in the same Claude Design project)

```
Lock direction B — Drafting Table — as the base. Apply these changes:

1. Hero headline: my name, "Giannis Vasilopoulos", as the H1 (Bricolage Grotesque, heaviest display weight, tight leading, 2 lines on desktop and mobile), like the name treatment in direction C but in Drafting Table style. Below it, as the tagline: "Frontend architecture, drawn to scale." Then the subline: "[ROLE] at [COMPANY]. Shipped in small, reviewed pieces — with an agentic workflow that keeps every change small." Keep the "Fig. 0 — Senior Frontend Engineer / Frontend Architect" label above the name.
2. Hero right side: replace the dashed photo placeholder with an annotated SVG architecture drawing of this site, captioned "Fig. 1 — this site, drawn to scale": browser → Next.js App Router (RSC, streamed) → content (Contentful/MDX) → /api/chat (Claude) → /api/mcp + /llms.txt + WebMCP for agents. Blueprint-line style, figure labels, leader lines. Move my photo to About.
3. Under the CTAs add a copyable terminal line: `$ curl giannis-vasilopoulos.com/llms.txt` with a copy button.
4. Dark palette: reduce chroma of bg/surface toward warm graphite (no visible brown cast); re-verify all contrast pairs. Make light (paper/cream) a first-class equal, not an afterthought.
5. Borrow from direction C ONLY for agent/instrument UI, restyled as Drafting Table spec sheets: status dots (online/idle/error, never color-only), an "Agent interface" table listing /llms.txt, /mcp, navigator.modelContext with live states, and a "Shipping since 2016" stat. Use these in the Agent View panel, the Under-the-hood HUD and the "Add me to your AI" block — nowhere else.
6. Graph-paper grid: decorative, ≤4% opacity, hidden below 640px.
7. Motion: diagram strokes draw in on scroll (CSS scroll-driven, stroke-dashoffset), ≤600ms feel; prefers-reduced-motion shows the final state. Page transitions: shared-element morph from card → case-study figure.
8. Footnotes: real accessible footnotes (link to note + back-link), not decorative superscripts.
9. Fonts: Bricolage Grotesque (variable, display only), IBM Plex Sans (UI/body), IBM Plex Mono (labels/code). Specify only the weights actually used.

Then regenerate: the system page, hero at 1440 and 390 (dark and light), and one case-study page using the figure/footnote vocabulary.
```

Next: Prompt 2 (full token system + shadcn variable mapping), applied to the locked direction.

### Token gap decisions (2026-11-27)

| Gap                      | Decision                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--duration-spin`        | 900ms linear                                                                                                                                              |
| `--color-fg/bg-disabled` | Alias `fg-subtle` / `surface-hover`, plus a dashed border (non-colour cue)                                                                                |
| `--color-header-bg`      | Alias `--color-bg` (opaque, no blur), with a hairline border when condensed                                                                               |
| `--color-code-highlight` | `light-dark(accent-50, accent-950)` plus a 2px left rule                                                                                                  |
| `--margin-note-width`    | 12rem; collapses inline via container query                                                                                                               |
| `--z-dock`               | 250, below toast, ⌘K and dialog; the expanded dock on mobile uses the overlay layer                                                                       |
| `--duration-blink`       | 1000ms `steps(2)`; static under reduced motion                                                                                                            |
| Skeleton highlight       | Not added; skeletons are static                                                                                                                           |
| **Naming**               | GV `accent` renamed to **`brand`** (`brand-ink`, `on-brand`) to avoid clashing with shadcn's `--color-accent` (hover fill). shadcn `--primary` → `brand`. |

### Prompt 4b: Expertise pillars, CV, stack (2026-11-27)

Run this after Prompt 4 has drafted Home. Summary first; the paste-ready prompt follows.

- **Download CV:** in the header (always visible), as the hero's secondary CTA, on About, in the footer, as a ⌘K action, as a ChatDock tool card and as MCP `get_cv`. Stable URLs `/cv.pdf` and `/cv.md`, generated at build time from the same content source. Show "Updated [Month YYYY]".
- **"Fig. 2: Engineering in the AI era"** replaces the "How I work" grid. Four sheets, each a claim plus a link to proof:
  1. Architecture & boundaries → case studies, `/system`, `/workflow` (harness/context engineering)
  2. Auditing AI output → **"Caught in review"** log (anonymised before/after AI-diff findings)
  3. Accessible & fast by default → HUD, **`/accessibility`** statement (WCAG 2.2 AA, EAA)
  4. AI-native interfaces → Ask Giannis (streaming, stop/retry, tool steps, failure states), JD Fit Report
- **Stack spec sheet:** compact on Home, full on About. Grouped, depth in words, no bars. Also in JSON-LD `knowsAbout`, llms.txt and MCP `get_profile`.
- **New pages:** "Caught in review" (under `/workflow`) and `/accessibility`.
- **To do:** collect 5–8 real, anonymised AI-diff findings from PR reviews for the log.

```
Home revisions before continuing with the other pages:

1. Download CV
- Header: "CV" button (secondary style; since 2026-12-25 a menu: open in new tab, download) always visible, incl. condensed header and mobile menu.
- Hero: secondary CTA "Download CV (PDF)" next to the primary CTA; the same menu as the header, as on About and in the footer.
- Also on About, in the footer, as a ⌘K action, and as a ChatDock tool result card ("Here's my CV" + file size + updated date).
- Show "Updated [Month YYYY]" next to it.

2. New Home section after "Selected work": "Fig. 2 — Engineering in the AI era". Four sheets in Drafting Table style, each with: number, a one-line first-person claim, 2–3 concrete bullets, and a "Proof →" link to an artifact on this site:
  01 Architecture & boundaries — "I design boundaries, not just components." State/data-flow boundaries, design systems, rendering fundamentals, and harness/context engineering (repo rules, types, agent instructions that keep AI on-architecture). Proof → case studies, /system, /workflow.
  02 Auditing AI output — "AI drafts; I decide what merges." Catching invented APIs, duplication, hard-coded values, over-engineering and security gaps; tracing cross-layer bugs; verifying loading/empty/error/overflow states. Proof → "Caught in review" log.
  03 Accessible & fast by default — "WCAG 2.2 AA and real-device speed are the baseline." Keyboard and screen-reader first, European Accessibility Act ready, budgets on constrained devices/networks. Proof → Under-the-hood HUD, /accessibility.
  04 AI-native interfaces — "I build AI UX people trust." Streaming, stop/retry, tool calling, structured outputs, clear failure states, honest latency and uncertainty. Proof → Ask Giannis, JD Fit Report.
Replace the earlier "How I work" principles grid with this section.

3. Stack spec sheet (compact on Home under the experience timeline; full version on About): grouped rows — Languages (TypeScript, JavaScript), Frameworks (React, Next.js App Router/RSC, Node.js), Styling & design systems (Tailwind v4, Base UI/shadcn, design tokens), Testing & quality (Vitest, Playwright, axe, oxlint/oxfmt), AI & agents (Claude Code, Vercel AI SDK, MCP/WebMCP, Context7), APIs (GraphQL, REST). Depth expressed in words ("daily since 2018", "production, N yrs"), never bars or percentages. [Fill real values.]

4. New page designs to add to the sitemap:
- "Caught in review" (under /workflow): a log of anonymized AI-diff findings. Each entry: category tag (invented API / duplication / hard-coded value / over-engineering / security / a11y / perf), a before/after diff CodeBlock, one-line why it mattered, how it was caught (hook/review skill/manual). Filter by category.
- /accessibility: conformance statement (WCAG 2.2 AA target), what's tested and how (axe in CI, keyboard, screen readers), known issues, contact for problems.

Keep everything in GV System tokens and Drafting Table vocabulary. Show the revised Home (1440 + 390, dark + light), then wait.
```

### Prompt 8: Evidence engine, RAG and MCP surfaces (2026-12-10)

Paste in the same Claude Design project. Background: [ADR-0010](../adr/0010-evidence-engine-rag-over-mcp.md) and [ADR-0011](../adr/0011-ai-security-and-cost-guards.md). Tracks D-R1–D-R10 in the kickoff plan. Item 7 (HUD rows) is superseded by Prompt 10: the rows go to the status strip.

```
New feature to design: the "evidence engine" (ADR-0010). The site indexes its own repo history (merged PRs, review threads, ADRs, docs, commits, source code) into a hybrid search index (keyword + semantic, fused, then reranked). Answers about "how this site was built" cite the exact PR, commit or file line. The same engine is exposed as MCP tools (search_evidence, check_fit, prompt evaluate_fit), and Ask Giannis now gets its tools through the site's own /api/mcp. Questions about Giannis himself are still answered from the full profile in the prompt, with no retrieval. The site shows this choice openly: "RAG where the corpus needs it, full context where it doesn't."

Rules: stay in B · Drafting Table and GV System 1.1. Existing tokens only. If a token is missing, add it in gv/ and log it in the changelog. Every new or changed artboard at 1440 and 390, graphite (dark) and paper (light). Use [BRACKETED] placeholders for numbers, SHAs and dates. Instrument UI (status dots, spec-sheet tables) only where direction C was already allowed: Agent View, HUD, "Add me to your AI", and now the Retrieval X-ray and the eval scoreboard. WCAG 2.2 AA: status never colour-only, visible focus, logical keyboard order, reduced-motion variant for anything animated. Scores are numbers plus a meter or icon plus a word, never bars alone.

1. Retrieval X-ray (gvc/07 ChatDock and site/Proto-Chat-*): the "How this works" drawer becomes a spec sheet with four stacked steps and leader lines between them:
   01 Query: the question as it was searched, plus the kind filter if any.
   02 Candidates: top 20 chunks as rows: kind chip, ref, title, dense score, keyword score, fused rank.
   03 Rerank: the best 6, with the rank change shown as ↑/↓ plus a number.
   04 Used: the chunks the answer cited, linked to the citation chips in the answer.
   Header row: "Strategy · retrieval (repo history)" or "Strategy · full context (profile)", indexed commit [SHA], latency, tokens.
   States: collapsed, open, a full-context answer (steps replaced by one line: "Answered from the profile in the prompt, no retrieval needed — why?"), index unavailable (falls back to profile), loading.
   On 390 the drawer is a bottom sheet, and steps 02 and 03 collapse into disclosure rows.

2. Citation chips (gvc/05 Content or gvc/07): variants per source kind: pr "#123", review "#123 · review", commit "a1b2c3d", adr "ADR-0010", doc "docs/…", code "path/file.ts#L12–40". Each has an icon, label and external-link affordance, plus hover, focus and visited states. Sourced vs inferred styling stays as it is.

3. /workflow (site/Workflow-*): an "Ask how this site was built" block: a one-line explainer, three suggested questions ("Why did you drop Contentful for the profile?", "What did review catch in the chat route?", "How are PRs kept under 200 lines?"), and the ChatDock opening pre-scoped to repo history. Link to the eval scoreboard.

4. Eval scoreboard (site/System-*): a spec sheet "Retrieval evals": recall@5, recall@20, MRR, faithfulness, golden-set size, indexed commit, last run, pass/fail against thresholds, and a small 30-run trend per metric (sparkline plus the latest value in words). States: passing, regressed (one metric under threshold), stale (no run in 48 h).

5. Agent View MCP tab (site/AgentView-* and gvc/08): the tool list grows to get_profile, get_experience, search_projects, get_case_study, get_cv, search_evidence, check_fit, plus a "Prompts" group with evaluate_fit. Each row: name, one-line description, input schema on expand, Call button. Add a live wire log below: JSON-RPC frames in order (→ initialize, ← result, → tools/list, → tools/call search_evidence, ← result) with direction, method, timing, and an expandable payload with copy. States: idle, running, error frame, rate-limited (429).

6. Labs experiment "Full context vs RAG" (site/Labs-* card plus a new artboard site/Lab-RAG-1440/390): one question input, two columns run side by side (left: full repo history in the prompt; right: retrieval). Each column shows the streamed answer, citations, input tokens, cost, time to first token and total latency. A verdict row says which won on each measure, in words. A footnote explains the crossover: "full context gets slower and costlier with every merge; retrieval stays flat." On 390 the columns become tabs, with a sticky comparison table.

7. HUD / "Under the hood" (b/System, site/Global-*): add rows "evidence index · [N] chunks @ [SHA] · reindexed [TIME AGO]" and "agents · [N] MCP calls this week · top tool [TOOL]", with status dots for index fresh, stale or unavailable.

8. Fig. 1 architecture (b/Hero-* and its reuses) and the Fit Report (site/Proto-Fit-*): in Fig. 1, add node H "Evidence index" fed by "CI · on merge", and the path /api/chat → "MCP client" → /api/mcp → H, labelled "the chat is just another MCP client". Keep the figure readable at 390. In the Fit Report, the evidence column can cite PR, commit and code chips from item 2.

9. Stretch, new page gvc/12 "MCP App": check_fit rendered inside a host chat (Claude or ChatGPT) as an interactive card in a sandboxed iframe, at 400 and 700 px wide: requirement → evidence → match rows, "Open full report" link to the site, and a compact light/dark pair that respects the host theme.

10. Guard states (gvc/07 ChatDock, site/Proto-Chat-*, site/Proto-Fit-*, site/Labs-*), from ADR-0011. Calm and honest, never alarming, always with a way forward (CV, email, booking link):
   - "Paused until [time]": the AI budget bank is empty until the next daily refill. Shows when it resumes (in words, plus the local time), with a suggested-question list that still works from the answer cache. A variant "Paused until [date]" for the monthly ceiling.
   - "Busy, try again in a moment": a short provider rate limit, after one quiet retry. Inline under the composer, not a full state.
   - "AI is off for maintenance": the kill switch is on.
   - "Couldn't verify you're human": the bot check failed. Offers retry, then the contact options.
   - Quota reached for the Fit Report ("2 reports a day from one network"), with the CV download.
   - A dropped-citation note under an answer: "1 source couldn't be verified and was removed."
   - The Fit Report's fixed footer: "Generated from a job description you provided. Not an endorsement." plus generation time and a short JD hash.
   - Links the model produced outside the allowlist render as plain text with a "link removed" hint. Show one example.
   - Labs "Full context vs RAG": a "recorded [DATE]" badge on recorded runs, "Run live" with remaining-today count, and its disabled state.
   - Retrieval X-ray: a "quarantined chunk" row style (excluded by the injection scan), shown only in the eval scoreboard's detail.
   - Eval scoreboard: add a "Red-team suite" sheet: categories (direct injection, indirect via repo, indirect via JD, exfiltration, forged history, off-topic, Unicode smuggling), pass/fail per category, last run.

Then update the Audit page for the new artboards (contrast pairs, focus, hit targets) and show me the changed and new artboards, then wait.
```

### Prompt 9: Full-stack proof, Postgres, Drizzle, Node.js and Go (2026-12-10)

Paste in the same Claude Design project, after Prompt 8. Background: [ADR-0012](../adr/0012-postgres-neon-drizzle.md) and [ADR-0013](../adr/0013-go-tooling-outside-vercel.md). Tracks D-F1–D-F9 in the kickoff plan. Item 5 (HUD rows) is superseded by Prompt 10: the rows go to the status strip.

```
New goal: the site must prove full-stack work, not only frontend and AI. The owner works mostly with Postgres, Drizzle and Node.js, and is learning Go. Everything below shows real data from this site and its repo; nothing is a mock-up of a fake product.

What exists now (ADR-0012, ADR-0013):
- One Postgres database (Neon) with three jobs: the evidence index from Prompt 8 (pgvector + full-text search fused in one SQL query), engineering metrics fed by a signed GitHub webhook, and a public read API (/api/v1/*) with an OpenAPI document.
- Go runs outside the website: "gv", a terminal client that talks to the site's MCP server, and an hourly uptime checker in GitHub Actions that writes to Postgres.

Same rules as Prompt 8: B · Drafting Table, GV System 1.1 tokens only (log any new token in gv/), every artboard at 1440 and 390 in graphite and paper, [BRACKETED] placeholders for numbers, SHAs and dates, WCAG 2.2 AA, status never colour-only, numbers + words, no bars-only charts. Charts are drafting-style: thin rules, labelled axes, the value written next to the mark, a data table toggle for screen readers.

1. Fig. 1 architecture (b/Hero-* and every reuse): add node "Postgres · Neon" under the API layer. Prompt 8's "Evidence index" node becomes a labelled part of it. Inputs: "GitHub webhook → /api/github/webhook" and "CI · index job". A separate dashed node outside the Vercel boundary: "Go · GitHub Actions" (uptime checker) writing to Postgres, and "gv CLI" calling /api/mcp. Leader-line captions: "one database, three jobs" and "Go runs outside the website". Keep it readable at 390 (stack the nodes; captions become a numbered legend).

2. /workflow "By the numbers" (site/Workflow-*): a spec-sheet section with four figures:
   - Fig. A: distribution of counted lines per PR with the 200 limit drawn as a ruled line, the median written in words ("median [N] lines, [N]% under the limit").
   - Fig. B: time to merge, rolling median over 12 weeks.
   - Fig. C: CI duration p75 per week, split by job.
   - Fig. D: "Caught in review" findings by category per month (small multiples, not stacked colours).
   Each figure has a caption with its source ("Postgres · materialized view pr_weekly_stats · refreshed [TIME AGO]"), a "view as table" toggle, and an empty state for a fresh database.

3. /system (site/System-*): two new sheets.
   - "Database": a schema diagram drawn like a drafting plate (tables as boxes with key columns, foreign keys as leader lines), migration count + last migration id and date, table and index sizes, rows per table, the role list with their rights (app_reader SELECT only, etc.), "branch per PR" note.
   - "Uptime": one row per checked endpoint (/llms.txt, /api/mcp handshake, /cv.pdf, /sitemap.xml, /openapi.json): status dot + word, latency, 30-day uptime %, a 30-day strip of hourly checks, last check time ("checked [N] min ago by Go · GitHub Actions").

4. New page: API docs (site/Api-1440 and site/Api-390), rendered from the OpenAPI document. Left rail: endpoints grouped (Profile, Work, Metrics, Evidence). Main: method + path, one-line purpose, parameters table, example request with a copy-as-curl button, example response (collapsible JSON), status codes, rate limit and caching notes (ETag, Cache-Control), "v1 · stable" badge, link to /openapi.json. States: endpoint selected, rate-limited example (429 with Retry-After), database waking ("first request after idle can take ~0.5 s").

5. HUD / "Under the hood" (b/System, site/Global-*): the status dots now come from the uptime checker: add "last check [N] min ago" and a 30-day uptime figure; add rows "db · Neon Postgres · [N] MB · migration [ID]" and "jobs · Go checker · hourly".

6. Labs (site/Labs-*): an entry "Learning Go — in public" with: what was built (gv, the uptime checker), three short lessons-learned notes, and a "Node vs Go" comparison card for the same ingest job (throughput, memory, binary/bundle size, lines of code), clearly labelled "learning project".

7. Terminal tab (gvc/08 "Add me to your AI", site/AgentView-*): next to the Claude / Cursor / ChatGPT tabs, add "Terminal": install line ("go install …/gv@latest" or download from Releases with checksum), and a sample session rendered as a monospace transcript: `gv tools`, `gv search "rate limiting"` (results with PR refs), `gv cv`. Copy buttons per command.

8. Home and About (site/Home-*, site/About-*): add pillar "05 Data & backend — 'I own the data path, not just the UI.'" to Fig. 2 with 2–3 bullets (Postgres schemas, migrations and roles; idempotent webhooks and typed APIs; search in SQL) and proof links (→ By the numbers, → API docs, → Database sheet). Update the Stack spec sheet rows: Databases (PostgreSQL: pgvector, full-text search, window functions, materialized views), ORM (Drizzle), Runtime (Node.js), Languages (+ Go, "learning, in public"), each depth in words and with a proof link.

9. Case study (site/Case-*): a new case study "One database, three jobs": problem (index, metrics and API without three services), the schema plate, the hybrid-search query explained in plain words, least-privilege roles, migrations on a branch per PR with the schema-diff comment, the cost (€0 on Neon Free) and the cold-start trade-off.

Then update the Audit page for the new artboards and show me the changed and new artboards, then wait.
```

### Prompt 10: Under the hood, the Code view (2026-12-27)

Paste in the same Claude Design project, after Prompt 9. Background: [ADR-0015](../adr/0015-under-the-hood-code-view.md). The text includes the choices made on the canvas since: "Part" labels, the title block, the rendering facts, the facts row and the motion.

```
New feature to design: "Under the hood", a third view of the site. The header toggle becomes Human | Agent | Code. Code shows how the page you are looking at is built, and how its author works today: small pull requests, written decisions, tests. It replaces the separate "Under the hood" HUD popover; the HUD's rows move into this view.

Audience, in order: a hiring manager who skims for 20 seconds, then a senior engineer who reads the code. The first must get it without clicking anything.

Rules: stay in B · Drafting Table and GV System 1.3. Existing tokens only (code-*, title-block-*, line, status-*). If one is missing, add it in gv/ and log it in the changelog. Every artboard at 1440 and 390, graphite (dark) and paper (light). [BRACKETED] placeholders for numbers, SHAs and dates. WCAG 2.2 AA: 44px targets, visible focus, status never colour-only. The motion budget B1–B8 applies. It must not look like VS Code: no activity bar, traffic lights, fake menus or terminal. Think of an architect's drawing set: the building, then the detail sheet.

1. The drawing (new site/Code-Home-1440 and -390). The real Home page stays visible and readable. Each section gets a thin drafted outline with corner marks and a label sitting on its top edge: "Part 6 · ExperienceSection.tsx · [61] lines · View source", numbered in page order. "Part", because Home's own figures use "Fig.". On the right edge, quiet vertical text says how it renders: "Server only · 0 KB client JS" for a part with no client components, "Server component · client parts: Link" for the rest. Labels are buttons. Show default, hover (leader line draws to the section), focus and pressed. Above the hero, a title block explains the view: "This is the same page, taken apart. Pick a part to read its source.", a "Back to Human view" button, and three facts: "≤200 lines per pull request, enforced by CI", "[N] written decisions", "[N] test files, run on every pull request". Outlines and labels must not move the page's layout. At 390 labels shorten to "Part 6 · ExperienceSection.tsx" and the rendering text moves to the workbench.

2. The workbench (new site/Code-Workbench-1440 and -390). Opens when a label is picked. It replaces the page area; the header stays. Drawn as one detail sheet with a title block, with a facts row under the title ("Server component · client parts: Link | Built from Section, Timeline, StackSpecSheet | Story + Playwright + axe | Built in [#PR], [N] lines") and three columns:
   - PARTS: the parts of this page as a flat list, the current one marked by more than colour.
   - CODE: tabs "ExperienceSection.tsx" and "ExperienceSection.stories.tsx". Line numbers, syntax colours from code-*, long lines wrap with a hanging indent and never scroll sideways. Lines with a note carry a numbered mark in the gutter.
   - WHY: numbered margin notes joined to their lines by leader lines. One or two sentences each, with an optional chip ([ADR-N], [#PR]). A second kind of note, "How it was made", says what the AI agent wrote and what the author changed. Below them PROOF: Storybook story, Playwright spec, file history, open on GitHub at [SHA].
   Header: "Part 6 · Experience", copy button, previous and next part, "Back to the drawing". The "Ask about my work" pill is hidden here.
   At 390: one column. The parts list becomes a compact picker, notes sit directly under the line they explain, Proof comes last.
   States: loading, failed to load (with retry and a GitHub link), a file with no notes, a long file of 250 lines, a note selected with its line highlighted.

3. Status strip (both artboards, bottom edge). One quiet mono line: "LCP [0.9] s good · INP [80] ms good · CLS [0.01] good · this visit | build [SHA] | CI checks ↗". Numbers always have a word. States: measuring, not supported in this browser. At 390 it collapses to "LCP [0.9] s good · [SHA]" and expands on tap. Show a second version with the later rows from Prompts 8 and 9 (uptime, evidence index, agents, db), so we know it scales.

4. The toggle with three options (gvc/06 Signature, and site/Home-*, site/AgentView-*, site/Global-*). Icon and label for each: person, robot, and a drafting symbol for Code (for example a section mark or angle brackets drawn with the same stroke). Show it in the header from 768 up, in the "This site talks to agents." section at 390 and 320, and each option selected. Propose what gives way in the header at 768 if it gets tight. The footer has two links, "Agent View" and "Under the hood".

5. Motion (gv/09 as "M7 · Taken apart", site/Motion-Storyboard-*, and a clickable site/Motion-Proto-Code). Existing duration and easing tokens only.
   a. Enter Code: on-screen outlines draw themselves (stroke-dashoffset, --duration-draw, --ease-plot, staggered in page order), then corner marks, labels and vertical text fade in. 600ms in total, page text never moves. Parts further down draw as they scroll into view.
   b. Title block: the three numbers use M4, a dimension line and then the digits settle once.
   c. Label hover and focus: the outline turns solid blue and the leader line draws, --duration-fast. Nothing else on the page dims or moves.
   d. Open a part, the main moment: the picked part's frame and label grow into the workbench's frame and title (shared-element morph, --duration-morph, --ease-emphasized), and the contents fade in. "Back to the drawing" plays it in reverse, to the same part.
   e. In the workbench: leader lines draw once from each note to its line, one after the other, 400ms in total. Picking a note draws its line again in blue; the line highlight appears at once. Previous and next: the marker in PARTS slides, the code swaps at once. Code never animates.
   f. Toggle: the selected marker slides between the three options, --duration-base. Human ⇄ Code: outlines fade out, --duration-fast. Agent keeps its sweep (M5).
   g. Status strip: a value that changes swaps digit by digit, --duration-fast.
   At 390: 240ms at most per step, no hover effects, opening a part uses the M5 sweep instead of the morph. Reduced motion, or no View Transitions support: final state at once. Focus moves at once in every case.

6. Replace the old HUD popover in gvc/09, b/System sheet 2 and site/Global-* with the status strip, and mark the old one "superseded".

Update the Audit page (contrast on highlighted lines, focus, hit targets, 320 reflow, motion against B1–B8), show me the changed and new artboards, and wait.
```

**Settled on the canvas (approved 2026-12-27, GV System 1.3.2).** Build from the artboards in [`docs/design/`](../design/README.md), pages "Under the hood · Code view" and its light twin. Where the prompt, the artboards and this list differ, this list wins:

- Entering Code at the very top moves the page down once, by about 170px, without animation. Scrolled down, nothing moves.
- Opening a part resizes a snapshot of its frame: the one B2 exception of M7.
- The three-option toggle is on every page. At 768 the navigation folds into Menu, search keeps its icon, and "rev." and the theme switch move into Menu.
- The rendering text stands in the side margin from 768 up; the "lies down" variant isn't needed. Below 768 it is the first line of the workbench's facts row.
- At 390 the code comes before "How it was made", with a small copy button at its top, so the first line of code shows sooner.
- When the source fails to load, the text is "The source did not load. The page itself is fine." It doesn't blame GitHub, because the source comes from this site.
- File and client component names come from the build, not from the artboards: the prototypes and state sheets still show early guesses (`IntroSection`, `NowSheet`, `PrinciplesSheet`).
- The "How I build with AI" link is left-aligned, as on `Code-Home-1440`; other Home artboards still centre it.

### Prompt 11: How I build with AI, solo and in a team (2026-12-28)

Paste in the same Claude Design project, after Prompt 10. It replaces the `/WORKFLOW` block of Prompt 4. The numbers were counted on 2026-12-28 from this repo and its merged PRs, without Dependabot.

```
Redesign /workflow, "How I build with AI", and add a small Home section for it. The current Workflow artboards mix two setups without saying so: how I work alone and how I work in a team. Show them as one loop with two ends. Replace the content; keep the visual language.

Audience, in order: a hiring manager who skims for 20 seconds, then a senior engineer who checks whether it's true. The first must get two things without clicking: agents do the work while checks and a person decide what ships, and the same method works alone and in a team.

Rules: B · Drafting Table and GV System 1.3.2. Existing tokens only; if one is missing, add it in gv/ and log it in the changelog. Every artboard at 1440 and 390, graphite (dark) and paper (light). WCAG 2.2 AA: 44px targets, visible focus, never colour-only. Motion budget B1–B8. Use the copy below as written. Don't add tools, commands, numbers or stages. Keep it public-safe: no employer, client or ticket names. No terminal, no robot or brain imagery, no glowing gradients.

1. Header (site/Workflow-1440 and -390).
   Label "§ Workflow". H1 "How I build with AI". Lede: "Agents do the work. Checks and I decide what ships. The same loop on my own and in a team."
   Below it a three-cell strip in the ProofStrip style, captioned "Measured on this site's repository":
   "112 of 117" / "pull requests at or under 200 lines" / "since 28 Nov 2026 · the other 5 are labelled exceptions"
   "15" / "written decisions" / "2 reversed later"
   "8" / "QA runs logged" / "2 found failures"
   No "Copy my setup" button.

2. § 01 "The loop", Fig. W. This is the main figure. One shared trunk with two entrances and two exits, like a rail line that splits at both ends. Both branches are always visible and have equal weight; there is no switch.
   Entrances, stage 1 "Start":
     Solo: "An idea and a design canvas."
     In a team: "A ticket, its links and related tickets."
   Trunk, stages 2 to 6, the same for both:
     2 Plan: "Checks current docs, writes plan and risk, asks until nothing is assumed." Stamp "I approve the plan"
     3 Slice: "Small pull requests, in stacks of up to 5." Two small limits: "Solo 200 changed lines", "Team 250 added lines"
     4 Build: "One slice at a time."
     5 Review: "Checks and reviews by risk." Stamp "I decide open findings"
     6 QA: "A separate agent tests, never fixes."
   Exits, stage 7 "Ship". This is one checkpoint, drawn once on each branch:
     Solo: "Git hooks, then CI." Stamp "I read the diff and merge"
     In a team: "Drafts the PR text and replies to reviewers." Stamp "I commit, push and post the replies"
   The open detail of 3 Slice also holds a short list, "When a pull request may go over the limit":
     "Generated or exported files" (#154)
     "One mechanical pass, such as a reformat" (#143)
     "Deleting code nothing uses" (#223)
     "A lint rule with the fixes it forces" (#174)
     "Pure moves or renames"
     Closing line: "Only I add the label. 5 of 117 used it: 4 fit a rule, 1 should have been split."
     Use this detail for the "open" state artboards, because it is the longest one.
   The exits join again at 8 Learn: "Proposes lessons." Stamp "I approve what is saved". A return line runs back to Start, labelled "the next change starts with better rules".
   The stamps are the HumanCheckpoint component and the most visible marks in the figure.
   Each stage opens a detail directly under its own row or column: What, Why, and one link to a real file where it is public. It is a native disclosure: one open at a time, all closed at first, and the figure must be complete with all of them closed. Show default, hover, focus and open.
   At 390 it is one vertical list. Start and Ship each show a "Solo" line and an "In a team" line under one heading; no side-by-side columns.

3. § 02 "One real change". A vertical trace of one pull request, always open, drawn like a revision log. Label "PR #263 · switch any page between Human and Agent". Entries:
   PLAN: "Planned as one pull request of about 140 lines. It came out at 293."
   SLICE: "Over the limit, so split in two: 178 and 194 lines."
   REVIEW: "The visual check passed. It compares final states."
   QA, failed: "2 of 12 use cases failed. The sweep animation never played."
   BUILD: "Fixed. A test now reads the animation midway."
   QA, failed: "The fix had a side effect: Home's numbers replayed on return."
   QA, passed: "3 of 3."
   LEARN: "Saved: check animations midway, not only at the end."
   The first failed entry is the visual peak of the page. Failed and passed use an icon and a word, not only colour. Links: "Pull request", "QA log", "The test".

4. § 03 "What must pass". Lede: "A riskier change has to pass more, alone or in a team." A radio group with four choices: "Fix a few lines", "Adjust a component", "Add a page section", "Touch auth or secrets". Next to it the full list of checks; the ones this change needs are marked "runs", the others stay visible but quiet, marked "not needed". A line names the level: "Level: Normal · 100 lines or more". The list never changes height. It always ends with three fixed rows: "I read the diff", "Git hooks", "CI".
   Checks, in order: web platform guides · format, lint, types, tests, unused code · conventions scan · ponytail review (is every line needed?) · simplify · code review (low, medium or high) · security review · visual check against the design · five browser setups · QA agent · deploy risk checked again · retro.
   Show all four selections at 1440, and one at 390.

5. § 04 "In a team". Lede: "Same loop. Other people depend on it, so the agent drafts and I post." Six rows, drawn as a spec sheet, not as cards. Each row: the job, the command in mono, and what the agent does.
   "Understand a ticket" /jira: "Reads the ticket and related tickets, finds the code, drafts a comment."
   "Stress-test the plan" grilling: "Asks in rounds, each question with a recommended answer."
   "Answer reviewers" /pr-feedback: "Sorts comments into Fix, No change needed and Your call. Drafts the replies."
   "Review a colleague's pull request" /pr-review: "Checks bugs, security, performance and conventions, then verifies each finding."
   "Update dependencies" /dependabot-prs: "Reports likely breaks. Merges only the ones I name."
   "Watch performance" web-probe: "Measures the running app against a saved baseline."
   Footnote: "grilling comes from Matt Pocock's public skills. The other commands live in a private repository."

6. § 05 "How it improves". Lede: "A mistake that comes back moves up a step, until a tool prevents it." Four rungs drawn as a rising stair:
   Memory: "Check animations midway." (#263)
   Rule: "Find tab panels by name. It came back a day later." (#249)
   Skill step: "Double the estimate for UI code." (#252)
   Enforcement: "Reviews were skipped, so a hook now blocks the handover." (#261)
   At 390 the stair becomes a list and keeps its order.

7. § 06 "The toolbox". A dense reference sheet, the quietest section on the page. Reuse LayerStack and CommandReference from gvc/10. Rows grouped by stage. Each row: name, what it does in up to eight words, a setup mark ("Solo", "Team" or "Both"), an origin ("Mine" or "Adopted"), and a link when it is public, otherwise the word "private". Marks use text, not only colour. No totals. grilling, domain-modeling and diagnosing-bugs link to their source, github.com/mattpocock/skills.
   Start and plan: /design-review (solo), /refresh-design (solo), /jira (team), grilling (team, adopted), domain-modeling (team, adopted), impact (team), graphify (both, adopted), Context7 (both, adopted), decision records (both).
   Slice and build: /split-prs (solo), gh stack (both, adopted), PR size meter (team), conventions (both), /split-scan (both), modern web guidance (both, adopted).
   Review and QA: /visual-qa (solo), five browser setups (solo; may become "Both" later, so the mark must be easy to swap), web-probe (team), security-audit (team, adopted), diagnosing-bugs (team, adopted), step gate (both), /conventions-scan (both), ponytail-review (both, adopted), code review (both, adopted), QA agent (both).
   Ship: public CI (solo), /small-commits, /pr, /pr-feedback, /pr-review, /pr-review-large, /dependabot-prs, /handoff (all team), PR size check (both).
   Learn: /retro (both), /memory-audit (both).
   At 390 each group is one closed disclosure with its name; at 1440 all groups are open.

8. Home, new § 02 after "This site talks to agents." (site/Home-*). Title "How I build with AI." The loop as one line of eight words with the four stamps as small marks and a legend "● I decide". Two sentences: "The same loop on my own and in a team." and "On one pull request the visual check passed and QA still found an animation that never played." Link "See the whole loop →", left-aligned. Shorter than the agents section. Experience becomes § 03, Contact § 04. Remove the older "How I build with AI" link from the agents section.

9. Navigation: "Workflow" in the header from 768 up, and in the footer. Not in the 390 header.

10. Motion, existing tokens only. The loop's lines draw once when it scrolls into view (--duration-draw, --ease-plot): both entrances together, then the trunk, then both exits. The stamps then settle in order, 600ms in total. The return line draws last. The gate picker swaps its marks with --duration-fast and nothing moves. Everything else uses the normal section reveal. Reduced motion: final state at once.

11. Mark as "later" and move off the main artboards, don't delete: "By the numbers" and "Ask how this site was built". Remove the nine-stage table and the hook code sample. Update PipelineStage (it now has a split variant), HumanCheckpoint, LayerStack and CommandReference in gvc/10.

Update the Audit page (contrast, focus, hit targets, 320 reflow, motion against B1–B8), show me the changed and new artboards, and wait.
```
