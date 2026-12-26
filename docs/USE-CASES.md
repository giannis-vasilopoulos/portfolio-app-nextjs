# Use cases

What each role can do, the expected result, and what covers it. Tracked in git in this repo, unlike the local-only default in the owner's global rules. A change to a route, API call or user action updates its rows in the same PR. Keep IDs; never reuse a deleted one.

- **Roles:** no login, sessions or role gates. `V` = visitor in a browser, `A` = agent or crawler over HTTP.
- **Writes:** none. `POST /api/mcp` only reads.
- **Covered by:** `e2e:` = `e2e/<name>.spec.ts`, `story:` = Storybook `play` test, `unit:` = Vitest. A covered row lists only what the test can't see. `manual` rows have full steps.

## Navigation

| ID    | Role | Use case                                  | Expected                                                                                           | Covered by                                                         |
| ----- | ---- | ----------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| NAV-1 | V    | Header links from `/`: About, then `G.V.` | `/about` with About marked `aria-current="page"`, then back to `/`; client-side, no full page load | story: SiteHeader (hrefs, aria-current). Navigation itself: manual |
| NAV-2 | V    | Header Contact from `/about`              | Lands on `/#contact`; the contact heading is in view, not hidden under the sticky header           | manual                                                             |
| NAV-3 | V    | Footer About and Contact                  | Same targets as NAV-1 and NAV-2                                                                    | story: SiteFooter (hrefs)                                          |
| NAV-4 | V    | First Tab on a page, then Enter           | "Skip to content" shows, Enter moves focus to `#main`                                              | story: SiteHeader SkipLink (link only). Focus move: manual         |
| NAV-5 | V    | Open an unknown URL, e.g. `/nope`         | 404 status, Next's default page (see Known gaps)                                                   | manual                                                             |

## Home `/`

| ID     | Role | Use case                    | Expected                                                                                             | Covered by                                       |
| ------ | ---- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| HOME-1 | V    | Open `/`                    | Hero, Proof, Experience, Contact, footer; canonical URL; no WCAG 2.2 AA violations in light and dark | e2e: home                                        |
| HOME-2 | V    | Click "Get in touch"        | URL ends in `#contact`, contact heading in view                                                      | e2e: home                                        |
| HOME-3 | V    | Click "Full stack on About" | Opens `/about`                                                                                       | story: ExperienceSection (href)                  |
| HOME-4 | V    | Copy the email              | Button reads "Copied", resets after 2 s; status is announced; failure reads "Copy failed"            | story: CopyField. Real clipboard content: manual |
| HOME-5 | V    | Click LinkedIn or GitHub    | Opens the profile in the same tab; the URLs match `links` in `content/profile.yaml`                  | story: ContactSection                            |
| HOME-6 | V    | "Book a call"               | Shown only when `calLink` is set in `content/profile.yaml`; not set today, so absent                 | story: ContactSection                            |

## About `/about`

| ID      | Role | Use case      | Expected                                                                                                                | Covered by |
| ------- | ---- | ------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------- |
| ABOUT-1 | V    | Open `/about` | Bio with years filled in, Experience list, full stack sheet, canonical URL; no WCAG 2.2 AA violations in light and dark | e2e: about |

## CV

| ID   | Role | Use case                                                                           | Expected                                                                               | Covered by                                                                                    |
| ---- | ---- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| CV-1 | V    | Open the CV menu in the header, the hero, About or the footer, pick "Download PDF" | Downloads `Giannis-Vasilopoulos-CV.pdf`; no page change                                | e2e: cv, story: CvMenu, SiteHeader, HeroSection, SiteFooter                                   |
| CV-2 | V    | Read the date next to the CV button                                                | Month from `cv.updated`; About adds the size; the header has it in its accessible name | story: SiteHeader, HeroSection, SiteFooter, unit: cv-file (size), format-month. About: manual |
| CV-3 | V    | Open the header at 320 and 390 px                                                  | Logo, About, Contact and CV on one line, no sideways scroll                            | e2e: overflow (sideways scroll at 320). One line: manual                                      |
| CV-4 | V    | Open any CV menu, pick "Open in new tab"                                           | A new tab shows `/cv.pdf` in the browser's viewer; the page stays                      | e2e: cv (header, keyboard), story: CvMenu, DropdownMenu. PDF viewer: manual                   |

## Design system preview `/system`

| ID    | Role | Use case                                      | Expected                                                                  | Covered by  |
| ----- | ---- | --------------------------------------------- | ------------------------------------------------------------------------- | ----------- |
| SYS-1 | V    | Open `/system` directly (nothing links to it) | Renders, `noindex, nofollow`; no WCAG 2.2 AA violations in light and dark | e2e: system |

## Motion

| ID       | Role | Use case                                       | Expected                                                               | Covered by                                                                    |
| -------- | ---- | ---------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| MOTION-1 | V    | Scroll `/` and `/about` at 1440                | Ruler fill grows with scroll; each § mark lights when its section does | story: ScrollRuler, unit: scroll-ruler.utils. On the real pages: manual       |
| MOTION-2 | V    | Scroll to the end of `/about` on a tall screen | The last timeline rail finishes drawing                                | e2e: about                                                                    |
| MOTION-3 | V    | Scroll Proof into view                         | Each value settles once, on first view                                 | story: ProofStrip                                                             |
| MOTION-4 | V    | Use `/` and `/about` with reduced motion on    | All content visible, no movement, copy still works                     | story: CopyField, ScrollRuler, ProofStrip (ReducedMotion). Whole page: manual |

## Agents, crawlers and API

| ID    | Role | Call                                                            | Expected                                                                                                                                                                                  | Covered by                                                                                                                                                                   |
| ----- | ---- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API-1 | A    | `GET /api/build-info`                                           | 200 JSON `commit`, `env`, `region`, `nodeVersion`; `s-maxage=3600`; POST gives 405                                                                                                        | e2e: build-info                                                                                                                                                              |
| API-2 | A    | `POST /api/mcp` from an MCP client, 2025 or 2026-07-28 protocol | `tools/list` gives `get_profile`, `get_experience`, `get_cv`; calls return the profile data as text and structured content. Foreign `Origin` 403, batch 400, body over 32 KB 413, GET 405 | e2e: agent, unit: route (mcp), tools. Real client: manual, `claude mcp add --transport http giannis <url>/api/mcp`, ask for the CV, expect a `get_cv` call with the markdown |
| API-3 | A    | `GET /` and `GET /about` with `Accept: text/markdown`           | 200 `text/markdown`, the profile as markdown; with `Vary: Accept` (the HTML answer has only Next's own `Vary`)                                                                            | e2e: agent, unit: proxy, profile-markdown.                                                                                                                                   |
| API-4 | A    | `GET /` as HTML                                                 | `Link` header lists `api-catalog` and `mcp-server-card`; both return 200 JSON, `api-catalog` as `application/linkset+json`, and every link in it resolves                                 | e2e: agent (catalog), unit: proxy (headers)                                                                                                                                  |
| API-5 | A    | WebMCP browser loads any page                                   | Registers the tools `/api/mcp` lists (`get_profile`, `get_experience`, `get_cv`), with the same results                                                                                   | e2e: agent, unit: webmcp, story: WebMcpTools                                                                                                                                 |
| API-6 | A    | `GET /llms.txt`                                                 | 200 `text/plain`: name, summary and links to live surfaces only; every site link returns 200                                                                                              | e2e: agent, unit: llms-txt                                                                                                                                                   |
| API-7 | A    | `GET /cv.md`                                                    | 200 `text/markdown`: the whole profile, education and languages included                                                                                                                  | e2e: agent, unit: profile-markdown                                                                                                                                           |
| API-8 | A    | `GET /cv.pdf`                                                   | 200 `application/pdf`; `get_cv` and `llms.txt` link it                                                                                                                                    | e2e: cv, agent, unit: tools, llms-txt                                                                                                                                        |
| SEO-1 | A    | `GET /sitemap.xml`, `GET /robots.txt`                           | Sitemap lists `/` and `/about`; robots allows search, blocks AI training crawlers                                                                                                         | e2e: seo                                                                                                                                                                     |
| SEO-2 | A    | Read JSON-LD on `/` and `/about`                                | `WebSite` and `ProfilePage`, both with the person                                                                                                                                         | e2e: home, about                                                                                                                                                             |
| SEO-3 | A    | Fetch the page's `og:image`                                     | 200 image, shared by all pages                                                                                                                                                            | e2e: seo                                                                                                                                                                     |

## Analytics

| ID    | Role | Trigger                                          | Expected                                                                              | Covered by                                                      |
| ----- | ---- | ------------------------------------------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| ANA-1 | V    | Page load, build with `NEXT_PUBLIC_POSTHOG_KEY`  | `POST /ingest/…` goes out; no cookies, no local or session storage, no other trackers | e2e: analytics (skipped without the key at build and test time) |
| ANA-2 | V    | Page load, build without the key (dev, previews) | No `/ingest` request                                                                  | manual                                                          |

## Known gaps (not fixed here)

- No custom 404 page: unknown URLs get Next's default page without header or footer.
- `content/case-studies/agent-readable-portfolio.mdx` has no route yet.

## QA log

| Date       | Branch@sha                              | Method + IDs                                                                                                                                   | Result     | Notes                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-24 | feat/motion-scroll-polish@9132a5c+dirty | manual parts only (playwright-cli, curl; dev server :3000, 1440x900): NAV-1, NAV-2, NAV-4, NAV-5, HOME-4, MOTION-1, API-2, API-3, API-4, ANA-2 | 10/10 pass | e2e and story suites not run. HOME-4: clipboard read back in headless Chromium, not a headed browser or the OS clipboard. MOTION-1: state sampled per 120px wheel step, Chromium only. ANA-2: dev server only, not a prod or preview build. content/profile.yaml was modified by something else mid-run (mtime 09:23:34); not part of the stated dirty set. |
| 2026-12-24 | feat/mcp-profile-tools@a522683+dirty    | e2e agent.spec (6/6) + MCP SDK v1/v2 clients + curl, prod build :3100: API-2, API-4, API-6, API-7                                              | 4/4 pass   | API-2 client was the official SDK (2025-11-25 and 2026-07-28), not Claude Code. Prod URLs checked as the same paths on localhost. Not run: unit suites, GitHub/LinkedIn links. cv.md has no stack depth or metrics.                                                                                                                                         |
| 2026-12-24 | feat/cv-download@00e32d2+dirty          | e2e cv, agent, home (15/15) + playwright-cli + curl, prod build :3100: CV-1, CV-2, CV-3, HOME-3, NAV-1, NAV-2, API-2, API-6, API-8             | 9/9 pass   | All 6 CV links clicked, plus one Tab+Enter. API-2 via raw HTTP, not a real MCP client; prod URLs checked as the same paths on localhost. NAV-2 at 1440 and 390. Chromium only; stories and unit suites not run; external links not checked.                                                                                                                 |
| 2026-12-25 | feat/cv-menu@049c71d+dirty              | e2e cv (8/8) + Playwright script, new-headless Chromium, prod build :3100: CV-1, CV-2, CV-3, CV-4, HOME-3, NAV-1, NAV-2                        | 7/7 pass   | Menus in header, hero, About, footer: inline PDF viewer in new tab, download, keyboard, outside click, 320/390/1440 light and dark, touch emulation at 390, header menu while scrolling; no console errors or warnings. Not driven: Firefox, WebKit, real touch devices, headed window. Stories, unit and other e2e specs not rerun.                        |
