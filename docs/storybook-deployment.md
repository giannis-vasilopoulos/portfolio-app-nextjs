# Storybook deployment

The Storybook is a second Vercel project on this repository, served at **storybook.giannis-vasilopoulos.com**. Every PR that touches it gets a preview deployment behind Vercel login.

Its settings live in the Vercel dashboard, not in a `vercel.json`: Vercel reads `vercel.json` from the repo root, so the site's project would pick it up too.

## Vercel project

Create it with **Add New → Project**, then import this repository a second time.

| Setting               | Value                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Project name          | `portfolio-storybook`                                                                                                                                              |
| Framework preset      | Other                                                                                                                                                              |
| Root directory        | `./`                                                                                                                                                               |
| Install command       | `pnpm install --frozen-lockfile`                                                                                                                                   |
| Build command         | `pnpm build-storybook`                                                                                                                                             |
| Output directory      | `storybook-static`                                                                                                                                                 |
| Node.js version       | 24.x                                                                                                                                                               |
| Environment variables | Only install-related ones the site project has (e.g. `ENABLE_EXPERIMENTAL_COREPACK=1` for pnpm 12). No Contentful keys: the Storybook build doesn't fetch content. |

Then:

1. **Settings → Git → Ignored Build Step:** choose **Custom** and enter `bash scripts/storybook-ignore-build.sh` (exit 1 builds, exit 0 skips). It builds only when `.storybook/`, `stories/`, `app/`, `src/`, the lockfile, pnpm settings or the build config changed since the last deployment, and always builds a branch's first deployment.
2. **Settings → Deployment Protection:** keep **Standard Protection** with Vercel Authentication on. Previews need a Vercel login; the production domain stays public.
3. **Settings → Domains:** add `storybook.giannis-vasilopoulos.com` to the production branch (`master`).

## Cloudflare DNS

Add the record Vercel asks for:

| Type  | Name        | Target                 | Proxy status |
| ----- | ----------- | ---------------------- | ------------ |
| CNAME | `storybook` | `cname.vercel-dns.com` | DNS only     |

DNS only is what Vercel recommends, and it lets Vercel issue the certificate. (The apex and `www` go through the Cloudflare proxy instead; `www` redirects to the apex with a 301.)

## Search engines

The Storybook is public but not indexed: `.storybook/main.ts` adds `<meta name="robots" content="noindex">` to both the manager and the preview pages. `/system` on the main site is the indexable design-system page.

## Check after setup

- `https://storybook.giannis-vasilopoulos.com` loads the Welcome page; Pages → System renders in the GV fonts.
- `curl -s https://storybook.giannis-vasilopoulos.com | grep robots` shows the noindex tag.
- A PR that only touches `e2e/` shows the Storybook deployment as **Canceled** (skipped), and a PR that touches `stories/` builds.
