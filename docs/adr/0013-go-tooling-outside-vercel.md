# ADR-0013: Go tooling outside the Vercel runtime

- **Status:** Proposed
- **Date:** 2026-12-10
- **Related:** [ADR-0008](0008-experimental-go-route-handlers.md) (Go route handlers, exited), [ADR-0010](0010-evidence-engine-rag-over-mcp.md) (the MCP server the CLI talks to), [ADR-0011](0011-ai-security-and-cost-guards.md) (cost envelope), [ADR-0012](0012-postgres-neon-drizzle.md) (where uptime results are stored)

## Context

The owner is learning Go and wants it visible on the site.

ADR-0008 ran Go as Next.js route handlers (`route.go`) and took its exit on 2026-12-09. The Vercel adapter pushes a container image to the project's registry on every build, previews included, and never removes old ones. After about three days the registry hit its image cap and every deployment failed, production included.

Could a cleanup job fix that? Checked 2026-12-10 (Vercel docs, Context7):

- **The tools exist.** Vercel's container registry has CLI and REST tools: `vercel vcr image ls`, `inspect` and `delete`, and `GET /v1/vcr/repository/{idOrName}/images`, with an `--untagged` filter. A GitHub Action could list and delete images with a Vercel token.
- **But no image says which deployment uses it.** Image metadata is id, tags, digest, size, `createdAt`, `pushedBy` and status. A job can't safely tell an unused image from one that production or an instant-rollback target still runs. Deleting the wrong one breaks that deployment on its next cold start.
- **The job would need a powerful token.** Vercel tokens are scoped to an account or team, not to the registry alone. It would sit in GitHub Actions with the power to change deployments and projects.
- **A failed job breaks deploys.** At about 30 PRs a week, the registry fills within days of the job breaking, and then every deploy fails again. That already happened once.
- **The feature is still experimental.** `route.go` in Next.js 16.5 still needs `experimental.goRoutes` and has no hosted deploy test coverage.

Vercel also has a separate Go runtime (Beta): `.go` files in `/api`, or a Go server project. Whether those builds use the same registry isn't documented in what was checked.

Go fits work that doesn't need a web runtime at all: command-line tools and concurrent network jobs.

### Options considered

| Option                                                                     | Pros                                                                                 | Cons                                                                                                                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. `route.go` back, plus a scheduled registry cleanup job**              | Go on the request path of the site itself.                                           | No reliable image ↔ deployment link, so the job is either too timid (the cap returns) or too eager (it breaks rollbacks). A broad Vercel token in CI. Experimental feature. |
| **B. A second Vercel project with the Go runtime** (e.g. `api.` subdomain) | Isolated from the site's builds. Go in production.                                   | Registry behaviour for the Go runtime unverified. A second project to run. CORS and a second domain.                                                                        |
| **C. Go off the web runtime: a CLI and scheduled jobs in GitHub Actions**  | €0 (Actions are free for public repos). Can't break the site. Go where it fits best. | No Go on the site's request path.                                                                                                                                           |

## Decision

Adopt **option C** now. Option A or B can come back later as a time-boxed experiment with its own ADR, only after a spike shows safe cleanup:

- a reliable image ↔ deployment link;
- a token scoped as narrowly as Vercel allows, in a protected GitHub environment;
- cleanup that keeps production, the last N production deployments (rollback) and open-PR previews;
- an alert when the registry passes 80% of its cap.

**Layout.**

- Go code lives in `tools/go/` with its own `go.mod`. No `go.mod` at the repo root, so Vercel's Go detection never triggers.
- CI for `tools/go/**`: `actions/setup-go` with a pinned version, `gofmt -l`, `go vet`, `go test ./...` and `govulncheck`.

**1. `gv`, a command-line client for the site.**

- Commands: `gv ask "…"`, `gv search "rate limiting"`, `gv cv`, `gv tools`.
- It talks to the public `/api/mcp` over Streamable HTTP with the official Go MCP SDK (`github.com/modelcontextprotocol/go-sdk/mcp`). It's a real MCP client, written in Go.
- It holds no secrets and calls only public tools, so ADR-0011's rate limits and spend breaker apply to it like any agent.
- Distribution: a release workflow on a `gv/v*` tag builds darwin, linux and windows for amd64 and arm64, and attaches binaries plus SHA-256 checksums to a GitHub Release. `go install` works too. A Homebrew tap waits for demand.

**2. An uptime checker for the agent interface.**

- A scheduled GitHub Actions job runs **hourly** and checks:
  - `/llms.txt`;
  - the MCP handshake and tool list;
  - `/cv.pdf` and `/sitemap.xml`;
  - `/openapi.json`.
- Checks run concurrently (`errgroup`) with timeouts. Results go to Postgres through the `prober` role with pgx (ADR-0012), then the job calls a signed revalidate endpoint.
- The status dots in the "Under the hood" status strip ([ADR-0015](0015-under-the-hood-code-view.md)) and the 30-day uptime on `/system` show this data instead of placeholders.
- Hourly, not every 15 minutes: each check wakes Neon for at least 5 minutes. Hourly costs about 15 of the 100 free CU-hours a month; every 15 minutes would cost about 60.

**3. A "Learning Go" entry in Labs.** Honest notes on what was learned, plus a later comparison of the evidence ingest step in Node and in Go (throughput, memory, code size) on the same corpus.

## Consequences

**Positive**

- Go in real use (an MCP client, concurrent network work, Postgres) at €0, with no risk to deploys.
- The status strip shows measured uptime, not decoration.
- `gv` is a memorable way to meet the portfolio: from a terminal, through MCP.

**Negative / risks**

- No Go on the site's request path, so the "Go in production" claim is limited to tooling and jobs. The site says so plainly.
- A second language in CI, scoped to `tools/go/**` changes.
- Release binaries are unsigned at first. Checksums are published; signing comes with demand.
- A GitHub cron can run late or skip under load, so uptime is approximate. The sheet shows the time of the last check.

**Follow-ups**

- Owner: add the `prober` role's connection string and the revalidate secret to GitHub Actions.
- Pick the pinned Go version in the first Go PR, and check the Go MCP SDK and pgx versions with Context7 there.
- Revisit A or B only with the spike above and a new ADR.
