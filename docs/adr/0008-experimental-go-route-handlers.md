# ADR-0008: Experimental Go route handlers

- **Status:** Superseded: exit taken on 2026-12-09 (see "Outcome"). Kept for history. Go continues outside the Vercel runtime: [ADR-0013](0013-go-tooling-outside-vercel.md).
- **Date:** 2026-12-06 (revised the same day after the first Vercel preview: `go.mod` and Fluid compute)
- **Related:** [ADR-0002](0002-toolchain-and-quality-gates.md) (CI gates), [ADR-0006](0006-ai-chat-vercel-ai-sdk.md) (AI routes stay in TypeScript), [ADR-0007](0007-testing-strategy-testing-trophy.md) (route handlers are tested end to end)

## Context

Next.js 16.5 added `route.go`: an App Router Route Handler written in Go with `net/http` (`func GET(w http.ResponseWriter, r *http.Request)`), next to `route.ts`. The owner wants to try it on this site with one real endpoint.

What the feature is today (Next.js docs, `app/api-reference/file-conventions/route-go.md`, bundled in `node_modules/next/dist/docs/`):

- **Experimental.** It needs `experimental.goRoutes: true` and Turbopack. Webpack is not supported. `next dev` and `next build` need Go 1.24+ on `PATH` (or `TURBOPACK_GO`). `next start` runs the compiled program and needs no Go.
- **Always dynamic.** No ISR, no `generateStaticParams`, and no JS segment config. The only option is a package-level `MaxDuration` constant.
- **One binary.** `next build` compiles every Go route into one executable, built for the build host's OS and architecture with CGO disabled. All routes share one process, so package-level state is shared too.
- **Runtime env.** Go reads the process environment at request time. `next.config` env inlining doesn't apply.
- **Package rules.** A route folder is `package route`, never `main`. HEAD (via GET) and OPTIONS are automatic. Other methods without a function return 405.
- **`go.mod`.** The docs say it's needed only to import the `next/go` SDK. When a route imports the SDK, `next dev`/`next build` write a `next/go` replace that points into the installed `next` package, and rewrite it whenever that path moves (for example after a pnpm upgrade), in CI too. The Vercel adapter is stricter: it fails the build without one (`Go entrypoint app/api/build-info/route.go requires a go.mod within the Next.js project`).
- **Deployment.** Adapter deployments need an adapter that supports `runtime: 'go'`. The Vercel adapter packages Go outputs (adapter-vercel #147, #173), but Next.js' own fixture README says there's no hosted deploy test coverage yet. In practice (#176), the Vercel build failed until **Fluid compute** was enabled on the project.

## Decision

Use Go route handlers **only for small, dynamic, non-UI endpoints**, starting with `GET /api/build-info`: commit, environment, region and Go version of the running deployment, as JSON.

- TypeScript stays the default for every other handler, including the AI routes (ADR-0006), the MCP endpoint and anything that renders React or needs ISR.
- **A minimal root `go.mod`** (`module github.com/giannis-vasilopoulos/portfolio-app-nextjs`, `go 1.24`), because the Vercel adapter requires one. No route imports the `next/go` SDK, so `next build` leaves the file untouched: no pnpm-store replace and no `go.sum`. Importing the SDK or a third-party module later brings that churn and a `go.sum`, so it needs its own decision.
- **Fluid compute stays on** in the Vercel project settings. It's a project setting, not code, so it's recorded here.
- **Go version is pinned in CI** with `actions/setup-go`, so builds don't drift with the runner image. CI also fails on unformatted Go (`gofmt -l app`).
- Go routes **return only known-safe values**: public deployment metadata, never secrets or the raw environment.
- **Tests:** Playwright request tests in `e2e/`, against the real `next build` output (ADR-0007). Go unit tests only if a route grows real logic. Direct `go test` doesn't include Next.js' generated wrapper.

## Consequences

- **Good:**
  - We learn the feature on a low-risk, read-only endpoint.
  - Go handlers start fast and need no Node runtime per request.
  - The endpoint feeds the planned "Under the hood" panel.
- **Cost:**
  - CI and every machine that runs `next dev`/`next build` need Go.
  - The Vercel project depends on two things outside `next.config`: the root `go.mod` and Fluid compute. Turning Fluid compute off breaks the build.
  - The preview deploy is the gate: `/api/build-info` must answer on a preview before a Go route change merges to `master` (which deploys production). #176 passed it.
- **Limits:**
  - No ISR or caching beyond HTTP headers (`Cache-Control: s-maxage`).
  - No WebSockets.
  - A compile error in any Go route fails the whole build.
  - A crash of the shared process takes down every Go route.
- **Lint:** oxlint, oxfmt and knip don't read `.go` files. `gofmt` in CI covers formatting.

## Exit

If the Vercel preview can't build or serve Go routes, or the experiment is removed or changed in an incompatible way, port `route.go` to `route.ts` (same path and response shape, so the e2e test stays), set `goRoutes` back to off, drop setup-go from CI, and delete `go.mod`. Mark this ADR Superseded.

## Outcome (2026-12-09)

The exit was taken. On Vercel, the adapter packages the Go routes as a container image and pushes it to the project's container registry (`next-go` repository) on every build, preview builds included. Old images are never removed. After about three days the repository reached Vercel's image cap (`DENIED: repository has reached the maximum allowed number of images`), and every deployment failed, production included.

Keeping Go would have meant a scheduled cleanup job with a Vercel token, deleting images that live deployments might still use. That costs more than the endpoint is worth. So, as planned:

- `app/api/build-info/route.go` became `route.ts`: same path, headers and fields, except `goVersion` became `nodeVersion`. Route handlers aren't prerendered by default, so `VERCEL_REGION` is read per request.
- `experimental.goRoutes`, the root `go.mod`, `actions/setup-go` and the `gofmt` check are gone. Fluid compute no longer needs to stay on for this route.
- The e2e test kept its checks, with `nodeVersion` in place of `goVersion`.

Lesson: an experimental runtime can carry platform costs that the framework docs don't mention. A per-build artifact with no retention is one of them, and the exit plan turned it into a one-PR change.
