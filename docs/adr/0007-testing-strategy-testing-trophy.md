# ADR-0007: Testing strategy, the Testing Trophy

- **Status:** Accepted. E2E browsers amended 2026-12-25, real phone browsers 2026-12-29, live site 2027-01-02 (see the amendments).
- **Date:** 2026-11-30
- **Related:** [ADR-0002](0002-toolchain-and-quality-gates.md) (this ADR replaces its "Tests" section), [ADR-0001](0001-ui-component-strategy.md), [ADR-0006](0006-ai-chat-vercel-ai-sdk.md)

## Context

ADR-0002 picked the tools (Vitest, Playwright, axe) but not how much of each kind of test to write. Without a rule, test suites drift toward many small unit tests of implementation details, snapshot files nobody reads, and slow e2e suites that repeat each other. They cost time and give little confidence.

The redesign also adds a Storybook (stories for components, sections and whole user journeys), AI route handlers and a content pipeline. Each of these needs a clear place in the test suite.

Kent C. Dodds' **Testing Trophy** gives the rule: _"Write tests. Not too many. Mostly integration."_ Its guiding principle is _"The more your tests resemble the way your software is used, the more confidence they can give you."_ It has four layers. From cheapest to most expensive:

1. **Static:** catch typos and type errors as you write code.
2. **Unit:** check isolated pieces of logic.
3. **Integration:** check that several units work together, the way a user uses them. **This is the biggest layer.**
4. **End to end (E2E):** a robot clicks through the real, running app.

## Decision

Follow the Testing Trophy strictly. Each layer has one tool, one place and one job.

### 1. Static (the base, runs on every commit)

- **TypeScript** in `strict` mode. Type-aware **oxlint** (react, jsx-a11y, nextjs, vitest and others; ADR-0002).
- **knip** for unused files, exports and dependencies.
- **zod** schemas at every trust boundary: content collections fail the build on bad content (ADR-0004), and API route input is parsed, never cast.

Static checks are free to run, so a bug class that a type or lint rule can catch gets a type or a rule, not a test.

### 2. Unit (small, pure logic only)

- **Vitest** in Node, files named `*.test.ts` in a `__tests__/` folder next to the code (see "Where tests live").
- **Only** for pure functions with real logic: request negotiation (`proxy.ts`), the rate limiter, message and history caps, slug and URL builders, contrast and token maths, content-to-markdown and `llms.txt` builders, JSON-LD builders.
- **Property-based tests with fast-check** (`@fast-check/vitest`, `test.prop`) when a function has an _always_ or _never_ claim: round trips, idempotence, invariants, limits. Examples: "a trimmed chat history never exceeds the cap and always keeps the latest message", "every sitemap URL is absolute and unique", "a generated theme always meets WCAG AA". Write one or two readable example tests first, then the property.
- No unit tests for components, hooks that only wire UI, or code that only calls a library.

### 3. Integration (the biggest layer)

Two kinds, both run by Vitest:

- **UI: Storybook stories are the integration tests.** `@storybook/addon-vitest` runs every story as a test in real Chromium (Vitest browser mode with Playwright):
  - every story renders, so render errors fail CI;
  - `play` functions act like a user: query by role, label and text through `storybook/test`, then type, click and assert;
  - the a11y addon runs axe on every story with `a11y: { test: 'error' }`, so a WCAG violation fails CI;
  - **Journeys** are stories too: each screen state of a flow (for example Ask Giannis: empty → streaming → refusal → rate-limited → error) is a story, and the step between states is a `play` function;
  - network goes through **MSW**; nothing of ours is mocked with `vi.mock`.
  - One story is one state worth showing to a designer _and_ one test. There are no separate jsdom component tests.
- **Server: route handlers are tested through their real exports.** Call `POST(request)` from `app/api/**/route.ts` with a real `Request`, the real guards and the real content, and swap only the model with `MockLanguageModelV4` + `simulateReadableStream` from the AI SDK. Assert on the streamed response, status codes (400, 429) and tool calls. Files are `__tests__/*.test.ts` next to the route.

### 4. E2E (thin top, real build)

- **Playwright** against `next build && next start`, one desktop Chromium project (extended by the 2026-12-25 amendment). Responsive layouts are covered by Storybook viewport stories, not by running every e2e test twice.
- **Only:**
  - one smoke test per route: it loads, has the right title and passes axe (WCAG 2.2 AA);
  - the few critical journeys that cross the whole stack: download the CV, send the contact form, the markdown and agent endpoints (`Accept: text/markdown`, `/llms.txt`, `/api/mcp`).
- Ask Giannis is not tested e2e against a real model. Its behaviour is covered at the integration layer with a mocked model.

### What we don't write

- **Snapshot tests** (`toMatchSnapshot`, `toMatchInlineSnapshot` and friends). They test markup, not behaviour, and get updated without being read. Banned by an oxlint rule.
- Tests of implementation details: internal state, class names, private functions, render counts.
- Shallow rendering, and mocks of our own modules.
- Tests of third-party code, for example shadcn's dialog focus trap. We test our usage of it in a story.
- The same behaviour at two layers, for example an e2e test for a form state that a story already covers.
- Coverage targets. Coverage is a hint for finding untested risky logic, not a goal.
- Visual-regression screenshots. Not now: the design is still changing (revisit after launch).

### Where tests live

| Layer                | Tool                                | Files                            | CI step                                 |
| -------------------- | ----------------------------------- | -------------------------------- | --------------------------------------- |
| Static               | tsc, oxlint, knip, zod              | (the code)                       | Quality job                             |
| Unit                 | Vitest (node) + fast-check          | `**/__tests__/*.test.ts`         | Quality job, `pnpm test`                |
| Integration (UI)     | Storybook + addon-vitest (Chromium) | `stories/**/*.stories.tsx`       | Quality job, Vitest `storybook` project |
| Integration (server) | Vitest (node) + AI SDK mocks        | `app/api/**/__tests__/*.test.ts` | Quality job, `pnpm test`                |
| E2E                  | Playwright + axe                    | `e2e/*.spec.ts`                  | Build and E2E jobs, after `next build`  |

**Location rules**

- **Vitest tests** (unit and server integration) live in a `__tests__/` folder that is a sibling of the code they test, one test file per module:
  - `proxy.ts` → `__tests__/proxy.test.ts`
  - `src/lib/rate-limit.ts` → `src/lib/__tests__/rate-limit.test.ts`
  - `app/api/chat/route.ts` → `app/api/chat/__tests__/route.test.ts`
- Vitest only runs `**/__tests__/**/*.test.{ts,tsx}`, so a test file anywhere else never runs.
- **Stories** live in the root `stories/` folder and mirror the component tree:
  - `src/components/ui/button.tsx` → `stories/components/ui/button.stories.tsx`
  - `src/components/signature/chat-dock.tsx` → `stories/components/signature/chat-dock.stories.tsx`
  - Journeys have no single component, so they get their own tree: `stories/journeys/<flow>/` (a `Map.mdx` plus one story file per screen).
  - Docs pages (`Welcome.mdx`, `DesignKit.mdx`) sit at the top of `stories/`.
- **E2E** specs live in the root `e2e/` folder.

## Consequences

**Positive**

- Most confidence per minute of CI: the biggest layer tests real behaviour in a real browser, at a fraction of e2e cost.
- Stories do three jobs at once: design review, documentation and tests. Journeys in Storybook are also the integration test suite.
- fast-check finds edge cases in the logic that matters most (limits, caps, URL building) without hand-picking inputs.
- A short, explicit "don't write" list keeps agent-written tests from drifting into snapshots and implementation details.

**Negative / risks**

- Storybook's `play` syntax is different from plain `test()` blocks. _Mitigation:_ keep `play` functions short and user-centric, with the same Testing Library queries.
- React Server Components in Storybook are still experimental. _Mitigation:_ pass data into presentational components as props, so stories render client-side; keep async data loading in thin page files that the e2e smoke test covers.
- Browser-mode tests need Chromium in CI. Playwright's Chromium is already installed for e2e.
- Property tests are random. _Mitigation:_ a failure prints its seed and counterexample. Replay with `{ seed }`, then add the counterexample as an example test.

**Follow-ups**

- The Storybook PR adds `@storybook/addon-vitest` and the `storybook` Vitest project, with `a11y: { test: 'error' }` as the default in `preview.tsx`.
- Re-enable the home axe e2e test when the App Router home replaces the legacy one.

## Amendment (2026-12-25): page specs in more browsers

**Context.** Every test ran in Chromium, so each UI change was handed over with "not tested in Safari or Firefox". The motion work already hit one bug that only shows where scroll timelines are missing.

**Decision.** The page specs (`home`, `about`, `cv`, `system`) also run in four more Playwright projects: Firefox and WebKit on desktop, an iPhone (WebKit) and a Pixel (Chromium). The other specs stay on desktop Chromium: they test endpoints, metadata and analytics, where the engine makes no difference. A new page spec joins the `pageSpecs` pattern in `playwright.config.ts`.

`pnpm e2e:browsers` builds and runs all projects on port 3100, next to a running `next dev`. In CI the Build job runs desktop Chromium and the Pixel; Firefox, WebKit and the iPhone each get their own parallel job, `E2E (<project>)`. Those jobs run in Playwright's Docker image, because installing the system packages with apt stalled for minutes on a slow mirror; its tag in `ci.yml` must match the `@playwright/test` version.

**Consequences.**

- A failure in any project blocks a merge, with one retry as before. The `E2E (…)` jobs must be required checks in the master ruleset for that.
- Three more CI jobs per PR, each with its own browser install and build. Running all projects in the Build job took 2m38s instead of about 50 s.
- Playwright's WebKit is a patched build, not Safari: a Safari-only bug can still get through, and touch feel and real speed on a phone stay untested.
- The phone projects run the same flows on a small screen. Layout states are still covered by the Storybook viewport stories, not by extra e2e tests.

## Amendment (2026-12-29): iOS Safari and Android Chrome, on a local simulator

**Context.** A dashed line on Home was missing on iPhones. Playwright's iPhone project has the same bug, but no test looked at whether the line was painted.

**Decision.**

- A bug Playwright can reproduce gets a Playwright test: it runs in CI, on every PR.
- `pnpm e2e:safari` (after `pnpm build`) opens Home, About and the case study in Safari on an iPhone simulator and in Chrome on an Android emulator. It fails on sideways scrolling and saves screenshots of the whole page in `test-results/devices/`, to look at. Local only: it needs Xcode and the Android SDK.
- The step gate runs it for every UI step from 20 added lines. Under that, run it by hand when the change touches what a phone browser does differently:
  - drawing: borders, masks, gradients, filters, blend modes
  - scroll-linked motion, sticky or fixed elements
  - viewport units, safe areas, the on-screen keyboard
  - a new page or a new page layout

**Consequences.**

- About 45 s and a busy CPU per run, so it isn't part of `e2e:browsers`.
- Android starts from the emulator's saved state only if that was made with the same renderer; otherwise a run takes about 10 s longer. To save it: `emulator -avd <name> -no-window -gpu host`, wait until it has started, then `adb emu kill`.
- Chrome on iPhone isn't covered by its own run: there is no ready-made simulator build, only Chromium built from source. It draws pages with the same WebKit as Safari; only its toolbars differ.
- iOS 27.3 by default (`IOS_VERSION=26.1` or `18.6` for older ones). It needs macOS 27.3: on 27.2.1 the simulator stayed on the Apple logo.
- A real phone stays untested: touch feel and speed.

## Amendment (2027-01-02): checks on the live site

**Context.** After a release, the owner checked LinkedIn's Post Inspector and Google's Rich Results Test by hand. Neither offers a public API for this. The tests on a PR don't see what only production has: the real domain, and Cloudflare in front of it.

**Decision.**

- `e2e/share.spec.ts` checks the same things for every page in the sitemap: the share tags, the image, and the JSON-LD fields each type needs. It runs on every PR, like the other specs.
- `.github/workflows/live.yml` runs every test tagged `@live` on the live site after each production deploy (`LIVE_URL`): share previews, structured data, sitemap, robots, the agent endpoints, the CV and the security headers, plus the redirects to the domain, which only exist there. It first waits until the domain serves the new build.
- A `@live` test only sends plain requests, never opens a `page`: no browser to install, and no visits in PostHog.
- A failure opens a GitHub issue assigned to the owner, or comments on the one still open. GitHub emails whoever started a run, and here that is Vercel's bot. The issue is locked, so only collaborators can comment, and the next release that passes closes it.

**Consequences.**

- A failure comes after the release: it doesn't roll anything back.
- How LinkedIn draws the card stays a manual check: the Open Graph tab of a deployment in Vercel, when the share image changes.
- The workflow is tied to the name of the Vercel project, through the deployment's environment name.
