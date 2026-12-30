# ADR-0016: A basic Content Security Policy, without nonces

- **Status:** Accepted
- **Date:** 2026-12-30
- **Related:** [ADR-0005](0005-analytics-posthog-cookieless.md) (PostHog goes through `/ingest`), [ADR-0011](0011-ai-security-and-cost-guards.md) (T6, output handling)

## Context

The live site sent only HSTS. A Content Security Policy (CSP) tells the browser what a page may load, so injected markup can do less harm.

All pages are prerendered and served from the CDN. Next.js writes inline scripts into them, 39 on Home.

Docs checked (Context7 and Next.js 16.5's bundled guide, 2026-12-30): `headers()` in `next.config.ts`, "Without Nonces".

### Options considered

| Option                                      | Pros                                                       | Cons                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **A. Static header with `'unsafe-inline'`** | Pages stay static and cached. One place, no code per page. | An injected inline script still runs.                                                      |
| **B. A nonce per request**                  | Blocks injected inline scripts.                            | Every page must render on each request: no static pages, no CDN cache, slower first paint. |
| **C. Hashes of the inline scripts**         | Strict, and pages stay static.                             | The scripts change with content and with every Next.js version; needs a build step.        |

## Decision

Adopt **option A**: everything comes from our own origin, and the policy sits in `next.config.ts` for every path.

- `frame-ancestors 'none'` stops other sites from framing ours. It replaces `X-Frame-Options`, which current browsers ignore when both are set.
- `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` come along.
- Development also allows `'unsafe-eval'`, which React needs for its debug info.
- No `upgrade-insecure-requests`: HSTS already covers the live site, and pages load nothing over `http`.
- No violation reports: they would need an endpoint, and browser extensions fill it with noise. The e2e test is the check.

## Consequences

**Positive**

- Scripts, styles, images, fonts and requests to other sites are blocked, and so are plugins, `<base>` and framing. It doesn't stop every way to send data out: the `/ingest` proxy to PostHog, navigating away and WebRTC, among others, stay open.
- `e2e/security-headers.spec.ts` opens every page in the sitemap, in five browser setups, and fails when our own policy blocks something while a page loads, or when the policy changes.

**Negative**

- An injected inline script, event handler or `javascript:` link is not blocked. The site takes no user input today. **Look at this again before the chat ships (phase 6)**, because it shows model output. A stricter policy must also deal with `/ingest`, which can serve files from any PostHog project under our own origin.
- Anything from another origin (the 3D globe demo, a third-party script) needs its own addition here.
- The Vercel toolbar doesn't load on preview deployments.
