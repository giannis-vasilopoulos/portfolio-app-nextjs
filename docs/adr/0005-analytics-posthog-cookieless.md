# ADR-0005: Analytics, PostHog in cookieless mode

- **Status:** Accepted. Slim SDK since 2026-12-30 (see the amendment).
- **Date:** 2026-11-30
- **Related:** [docs/redesign/README.md](../redesign/README.md) (audit items 4 and 5)

## Context

The live site loads Google Tag Manager and Cookiebot through `@next/third-parties` in `src/layouts/MainLayout.jsx`. The Cookiebot banner covers the hero on first paint. The redesign brief asks for "no cookie wall", real-user Web Vitals for the HUD, and insight into the AI features (chat usage, cost, failures).

## Decision

Use **PostHog** (EU cloud) with **`cookieless_mode: 'always'`**, and remove GTM, Cookiebot and `@next/third-parties`.

- Initialise `posthog-js` in `instrumentation-client.ts` with:
  - `cookieless_mode: 'always'`: no cookies, no localStorage or sessionStorage. PostHog counts visitors with a privacy-preserving server-side hash.
  - `person_profiles: 'never'`: `identify()` becomes a no-op, so no persistent personal ID exists.
  - `capture_performance: { web_vitals: true }` for real-user Core Web Vitals.
- Enable cookieless mode in the PostHog project settings too. Without it, PostHog drops cookieless events.
- Proxy PostHog through the site's own domain with `next.config.ts` rewrites (`/ingest/static/*` and `/ingest/array/*` to `eu-assets.i.posthog.com`, `/ingest/*` to `eu.i.posthog.com`, plus `skipTrailingSlashRedirect: true`). This avoids third-party request blocking and keeps one origin.
- AI features report through `@posthog/ai` (LLM analytics: tokens, cost, latency, errors per conversation). See [ADR-0006](0006-ai-chat-vercel-ai-sdk.md).

### Options considered

- **Keep GTM + GA4 + Cookiebot:** needs the banner and loads heavy third-party script. Rejected.
- **PostHog with cookies and `cookieless_mode: 'on_reject'`:** richer data (session replay, returning visitors) but brings the banner back. Rejected; the data isn't worth the banner for a portfolio.
- **Vercel Web Analytics:** cookieless and simple, but no custom events, funnels or LLM analytics.

## Consequences

**Positive**

- No cookie banner and no layout shift on first paint.
- One tool covers traffic, Web Vitals, custom events (CV downloads, ⌘K use, chat opens) and LLM cost.
- Removes `@next/third-parties` and two third-party scripts.

**Negative / risks**

- Less detail: no session replay, and returning visitors are only estimated.
- **Legal:** PostHog says this mode needs no banner. Some privacy writers argue an EU site still needs one. The banner can only go if _nothing_ on the site sets cookies or uses storage for tracking. Keep it that way, and get privacy advice if the site starts collecting more.
- The `/ingest` proxy is a public route. It only forwards to PostHog's hosts.

**Follow-ups**

- Add a short privacy note to the footer: what is collected and that no cookies are set.
- Verify in DevTools → Application that no cookies or storage entries appear.

## Amendment (2026-12-30): the slim SDK

**Context.** `posthog-js` was the largest script on every page (118 KB of 349 KB of JavaScript). Most of it is features this site doesn't use: session replay, surveys, feature flags, error tracking, logs and the toolbar.

**Decision.** `src/lib/init-posthog.ts` loads `posthog-js/dist/module.slim` and adds back only `AnalyticsExtensions`: pageviews, clicks (autocapture) and Web Vitals, plus heatmaps and dead clicks, which stay off in the project settings. That saves 44 KB per page.

**Consequences.**

- Turning on another feature in the PostHog project does nothing until its extension is added here, for example `ErrorTrackingExtensions`.
- This is PostHog's documented setup ("Tree shaking with the slim bundle" in the [JavaScript docs](https://posthog.com/docs/libraries/js)). Every import of `posthog-js` must use the same `dist/module.slim` path, or both SDKs end up in the bundle.
- `e2e/analytics.spec.ts` checks that pageviews, clicks and Web Vitals go out. It runs on every PR, Dependabot's included.
- That spec used to pass without a pageview: PostHog drops events from automated browsers, and the test matched a feature-flag request instead. It now reads the events.
