# ADR-0014: MCP server on the TypeScript SDK v2, stateless, serving both protocol eras

- **Status:** Accepted
- **Date:** 2026-12-24
- **Amends:** [ADR-0010](0010-evidence-engine-rag-over-mcp.md) (the wire log shows `server/discover`, not `initialize`)
- **Related:** [ADR-0011](0011-ai-security-and-cost-guards.md) (T10, transport guards), [ADR-0013](0013-go-tooling-outside-vercel.md) (`gv` is a client of this server)

## Context

`/api/mcp` was a stub that the server card already advertised. The installed `@modelcontextprotocol/sdk` 1.x stops at protocol 2025-11-25. Protocol 2026-07-28 removes the `initialize` handshake and sessions: every request carries its own version, client info and capabilities. Clients of both eras are in use.

The first tools (`get_profile`, `get_experience`, `get_cv`) return public data from `content/profile.yaml`. They take no input, call no paid service and hold no secrets.

Docs checked (Context7 and the 2.6.0 package source, 2026-12-24): `createMcpHandler`, `registerTool`, `originValidationResponse`, `readRequestBody`.

### Options considered

| Option                                         | Pros                                                                      | Cons                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **A. Stay on `@modelcontextprotocol/sdk` 1.x** | Already installed.                                                        | No 2026-07-28 support. Brings `hono` and `express`, which we don't use. |
| **B. `@modelcontextprotocol/server` 2.x**      | Serves both eras from one web-standard `fetch`. Three small dependencies. | New major version; its API can still move.                              |
| **C. Hand-written JSON-RPC**                   | No dependency.                                                            | We would own protocol compliance for two eras.                          |

## Decision

Adopt **option B**.

- **Stateless.** Each request builds its own server from `getAgentTools(profile)`. No sessions, no store.
- **One tool list.** `src/lib/agent/tools.ts` holds the names, descriptions and results. WebMCP registers the same list, and the Agent View will read it. A new tool ships in the PR that builds its content.
- **Transport guards from ADR-0011**, in the route:
  - `Origin`: the site and the deployment's own host pass, and so do requests without one (server-side agents). Anything else gets 403.
  - Batches get 400. The SDK would answer up to 100 calls per request for 2025 clients.
  - A body over 32 KB gets 413. `maxDuration` is 10 seconds.
  - `subscriptions/listen` is refused: the tool list never changes at runtime, and each stream would hold a function open.
- **Server card** in the draft Server Card schema. The draft doesn't list tools in the card, so clients read them from `tools/list`. The card stays at `/.well-known/mcp/server-card.json`, linked from the API catalog and the `Link` header.

## Consequences

**Positive**

- Claude, Cursor and other clients can read the profile and CV without scraping, on either protocol era.
- `hono` and the rest of the 1.x dependency tree leave the lockfile.

**Negative / risks**

- **No rate limit yet.** Calls are static and cost only function time. ADR-0011's L2 limits must ship before any tool that spends money.
- The own-host check trusts the request's host, so it doesn't stop DNS rebinding against a local dev server. Accepted: every tool returns public data. Revisit before a tool returns anything private.
- The Server Card format is a draft and may change path or shape.
