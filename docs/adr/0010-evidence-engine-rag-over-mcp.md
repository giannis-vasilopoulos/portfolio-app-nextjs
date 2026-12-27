# ADR-0010: Evidence engine, RAG over the repo's history, served through MCP

- **Status:** Proposed
- **Date:** 2026-12-10
- **Amends:** [ADR-0006](0006-ai-chat-vercel-ai-sdk.md) (its "no vector database" grounding). The profile corpus stays in a cached prompt. Everything else in ADR-0006 stands.
- **Related:** [ADR-0004](0004-content-source-mdx.md) (one content source), [ADR-0005](0005-analytics-posthog-cookieless.md) (no identity), [ADR-0007](0007-testing-strategy-testing-trophy.md) (route handlers tested end to end), [ADR-0009](0009-contentful-for-writing.md) (posts reach agents as markdown), [ADR-0011](0011-ai-security-and-cost-guards.md) (security and cost guards for every surface here), [ADR-0012](0012-postgres-neon-drizzle.md) (the Postgres platform the index lives on)

## Context

Frontend and full-stack job ads increasingly ask for **RAG pipelines** and **MCP integrations**. The roadmap covered half of that:

- **MCP server:** planned for phase 5 (`/api/mcp`, read-only profile tools, "Add me to your AI", Agent View).
- **MCP client:** not planned. Nothing on the site consumes an MCP server.
- **RAG:** rejected by ADR-0006, correctly. The profile corpus (CV, case studies, posts) is about 20K tokens and fits in a cached prompt. RAG over it would be decoration, and a technical reader would see that.

So RAG needs a corpus that earns it. The repo's own engineering history does (measured 2026-12-10):

| Source                                                | Size today      |
| ----------------------------------------------------- | --------------- |
| 100 merged PRs (title + description)                  | ~178K chars     |
| `docs/` (ADRs, redesign docs; design canvas excluded) | ~110K chars     |
| TS/JS source (`src/`, `app/`, `proxy.ts`)             | ~59K chars      |
| Commit messages (234)                                 | ~18K chars      |
| **Total**                                             | **~90K tokens** |

It grows by about 30 PRs a week during the redesign. ~90K tokens still fits in a long context, so the case for RAG isn't "it can't fit". It is cost and first-token latency that grow with every merge, precision that drops as unrelated history fills the prompt, and citations that need to point at one PR, commit or file line, not "somewhere in the repo". The repo is public, so indexing it publishes nothing new.

That corpus answers the question recruiters and engineers actually ask about this site: _how was it built, and why?_ It also feeds the planned `/workflow` page, "Caught in review" and the JD Fit Report.

Docs checked (Context7, 2026-12-10): AI SDK `embed`/`embedMany`, `rerank`, `cosineSimilarity`, `@ai-sdk/mcp` `createMCPClient` (HTTP transport, `tools()`, `close()`); the Voyage provider (embedding and reranking models, recommended through AI Gateway; `inputType: 'query' | 'document'`); Upstash Vector hybrid indexes (dense + sparse, RRF fusion, metadata filters, namespaces); Drizzle pgvector (`vector()`, HNSW `vector_cosine_ops`, `cosineDistance`) and `tsvector` generated columns with GIN; Neon Free limits; the MCP Apps extension (`ui://` resources, `@modelcontextprotocol/ext-apps`).

### Options considered

| Option                                                                  | Pros                                                                                                                                                                             | Cons                                                                                                         |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **A. No RAG, full context for everything**                              | Nothing new to run. Works today.                                                                                                                                                 | Cost and latency grow with every merge. Coarse citations. Nothing to show for the job-ad terms.              |
| **B. RAG over the profile corpus**                                      | Smallest corpus, easiest to build.                                                                                                                                               | Fake: 20K tokens fit in a prompt. Undermines the honesty the chat is built on.                               |
| **C. RAG over the repo history, Upstash Vector hybrid index**           | Real need. Hybrid search and RRF built in. REST client, no connection pool. Namespaces for safe reindex.                                                                         | A new service and dependency. Free tier limits to check.                                                     |
| **D. RAG over the repo history, Neon Postgres + pgvector + `tsvector`** | Hybrid search in plain SQL. One database for the index, the engineering metrics and the public API (ADR-0012). Shows Postgres and Drizzle depth, which the owner wants to prove. | More SQL to own. Cold starts of a few hundred ms after 5 idle minutes (Neon Free).                           |
| **E. Precomputed embeddings in a blob, cosine search in the function**  | No database at all.                                                                                                                                                              | No keyword search, the whole index loads on cold start, and it stops scaling about when it gets interesting. |

## Decision

Adopt **option D** (revised 2026-12-10: it was C, Upstash Vector, until the owner made Postgres, Drizzle and Node.js part of what the site must prove; see ADR-0012): an **evidence engine**, a RAG pipeline over the repo's engineering history, exposed as MCP tools that the site's own chat consumes.

**Two grounding strategies, chosen by corpus size.** The profile corpus stays in Ask Giannis's cached system prompt (ADR-0006). The engineering-history corpus is retrieved. The site says which one answered, and why (see "Showing it").

**Corpus.**

- In: ADRs and `docs/` (not `docs/design/canvas/`), merged PR titles and descriptions, PR review threads, commit messages, and TS/TSX source in `src/` and `app/`.
- Out: `plans/` (local only), bot comments (Vercel, Dependabot, CI), lock files, generated files, `.env*` files and secrets.

**Ingestion.**

- A GitHub Actions job runs on push to `master`, plus `workflow_dispatch` for a full rebuild. It reads PRs through the GitHub API with the built-in `GITHUB_TOKEN`.
- Chunkers: markdown by heading, code by top-level declaration, one chunk per PR description and per review thread, one per commit message.
- Each chunk keeps metadata: `kind` (`adr` · `doc` · `pr` · `review` · `commit` · `code`), `ref` (PR number, short SHA or `path#Lstart-Lend`), `url`, `date` and `title`.
- The chunk id is a content hash, so a run embeds only new or changed chunks and deletes chunks that disappeared. A full rebuild writes to a new index version (`index_version` column) and switches the active version only after the retrieval evals pass.

**Embeddings and store.**

- Voyage `voyage-4` embeddings through AI Gateway (`inputType: 'document'` when indexing, `'query'` when searching). One model for prose and code, so there's one vector space.
- A Postgres table `evidence_chunk` on Neon (ADR-0012), defined in Drizzle:
  - `embedding vector(1024)` with an HNSW `vector_cosine_ops` index;
  - a generated `tsvector` column with a GIN index for exact terms (PR numbers, API names, error strings);
  - metadata columns (`kind`, `ref`, `url`, `date`, `title`, `content_hash`, `index_version`).
- Hybrid search is **one SQL query**: a vector top-k and a full-text top-k in CTEs, fused with RRF (`1 / (60 + rank)`) and filtered by `kind`. It's written with Drizzle's `sql` template, so every value is a bound parameter.

**Retrieval.**

1. Embed the question.
2. The hybrid SQL query, top 20, fused with RRF, optionally filtered by `kind`.
3. Rerank with Voyage `rerank-2.5` to the best 6.
4. Answer with the chunks in context. Every claim cites a chunk id that links to the PR, commit or file line on GitHub.

Each answer returns a **retrieval trace**: the query, the candidates with dense, sparse and fused scores, the reranked order and the chunks the answer used. The UI renders it, and the evals read it.

**MCP surface.** Phase 5's `/api/mcp` gains:

- `search_evidence(query, kinds?)`: the retrieval above, returning cited chunks.
- `check_fit(job_description)`: the JD Fit Report (Sonnet, ADR-0006), with evidence from the profile corpus and `search_evidence`.
- An MCP prompt `evaluate_fit`, so a recruiter's own agent can run the fit report.

**MCP client.** Ask Giannis gets its tools through `@ai-sdk/mcp` `createMCPClient` (HTTP transport) pointed at the site's own `/api/mcp`. Outside agents and the on-site chat share one tool layer, defined once. The chat consumes no third-party MCP servers: a public, unauthenticated endpoint shouldn't hold other services' tokens or pass visitor text to them. If the extra hop adds more than 100 ms at p95, the chat calls the same tool functions in process and keeps the MCP route for outside agents.

**Guards:** [ADR-0011](0011-ai-security-and-cost-guards.md) covers every surface here: its threat model, guard layers L1–L12 and the cost envelope. The parts specific to this ADR:

- Corpus and index integrity (ADR-0011 L8): author allowlist, bot bodies excluded, secret and injection scans before embedding, write token only in CI.
- Retrieved chunks go into the prompt as delimited data with provenance (L5), and every citation must match a retrieved chunk (L7).
- `search_evidence` and `check_fit` have their own per-IP limits and global daily quotas (L2), and the spend breaker counts embeddings and reranking (L3).

**Quality.**

- A golden set (`evals/retrieval/*.json`: question → expected refs) measures recall@k and MRR against the live index. It runs monthly and before each AI release (ADR-0011 cost envelope) and on `workflow_dispatch`, not on every PR, because it needs secrets and costs money.
- A small LLM-judged faithfulness check (Haiku as the judge) runs in the same job, with a fixed spend cap.
- Unit tests cover the chunkers and the trace shape, and route-handler tests cover the tools with a mocked index (ADR-0007).
- The latest results are written to a JSON file that the site renders.

**Showing it.**

- The "How this works" drawer becomes the **Retrieval X-ray**: candidates, scores, rerank and the cited lines.
- `/workflow` gets "Ask how this site was built".
- `/system` gets the **eval scoreboard**.
- Labs gets **Full context vs RAG**: one question through both pipelines, with tokens, cost, latency and citations side by side. It measures the crossover this ADR argues for.
- The Agent View's MCP tab shows a live **MCP wire log** (`server/discover`, `tools/list`, `tools/call` frames; [ADR-0014](0014-mcp-server-sdk-v2.md)).
- The "Under the hood" status strip ([ADR-0015](0015-under-the-hood-code-view.md)) shows **agent traffic**: MCP calls this week and the top tool, from cookieless PostHog events with no identity (ADR-0005).

**Stretch, decided when picked up:** an MCP Apps UI (`ui://` resource) for `check_fit`, so the report renders as an interactive card inside Claude or ChatGPT. It adds `@modelcontextprotocol/ext-apps`.

**New dependencies:**

- The Postgres dependencies come from ADR-0012 (`drizzle-orm`, `@neondatabase/serverless`; dev: `drizzle-kit`, `@electric-sql/pglite`).
- `@ai-sdk/mcp` (runtime) for the chat's MCP client.
- Voyage through AI Gateway needs no package. `@ai-sdk/voyage` only comes in if the Gateway doesn't list the models.

Each is checked with Context7 in the PR that adds it.

## Consequences

**Positive**

- A real RAG pipeline with a reason to exist: chunking, hybrid search, reranking, citations, incremental indexing and retrieval evals.
- MCP on both sides: the site serves tools, and its own chat consumes them.
- The judgment is visible: the site shows where it doesn't use RAG and measures why.
- `/workflow`, "Caught in review" and the JD Fit Report get evidence down to the PR or line.

**Negative / risks**

- Voyage via the Gateway, plus the Neon database from ADR-0012. Secrets: two Postgres roles' connection strings (ADR-0012) and the Gateway key the chat already needs. Without them, `search_evidence` returns "index unavailable" and the chat answers from the profile corpus only, so forks, previews and Storybook still build.
- More public, paid endpoints. ADR-0011's guards ship before or with each tool, and those PRs get `/code-review high`.
- The index can drift from `master` if the job fails. The trace and the scoreboard show the indexed commit SHA, and a failed run alerts through the workflow status.
- PR descriptions and review threads become answer material, so writing them well matters more. That is in line with the small-PR discipline anyway.
- Per-token prices (Voyage embeddings and rerank) are not verified yet. The owner checks them before the index PR.

**Follow-ups**

- Owner: the Neon setup from ADR-0012, and confirm the Voyage models are on the Gateway.
- Measure the corpus and the token cost of a full rebuild in the first ingestion PR, and record them here.
- Decide whether `search_evidence` also covers the profile corpus, once the Full context vs RAG lab has numbers.
