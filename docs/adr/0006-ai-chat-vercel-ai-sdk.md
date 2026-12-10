# ADR-0006: AI features, Vercel AI SDK with Claude

- **Status:** Accepted, amended by [ADR-0010](0010-evidence-engine-rag-over-mcp.md) (RAG for the repo's engineering history; the profile corpus stays in a cached prompt) and [ADR-0011](0011-ai-security-and-cost-guards.md) (guards: threat model, guard layers, cost envelope)
- **Date:** 2026-11-30
- **Related:** [docs/redesign/README.md](../redesign/README.md) (Tier 1 features), [ADR-0001](0001-ui-component-strategy.md), [ADR-0004](0004-content-source-mdx.md), [ADR-0005](0005-analytics-posthog-cookieless.md)

## Context

The redesign adds two AI features:

- **Ask Giannis:** a streaming chat grounded only in the site's content, with citations, tool calls (open a case study, download the CV, book a call), stop/retry and clear failure states.
- **JD Fit Report:** paste a job description, get requirements mapped to evidence and honest gaps.

These are public, unauthenticated endpoints that cost money per request, so cost control and abuse protection are part of the design.

## Decision

**SDK:** use the **Vercel AI SDK**.

- `ai` on the server: `streamText` in a route handler (`app/api/chat/route.ts`), returned via `createUIMessageStreamResponse`, with tools defined via `tool()` and zod schemas.
- `@ai-sdk/react` on the client: `useChat` inside the custom `ChatDock` signature component (ADR-0001). Not Vercel's AI Elements: the chat UI is a signature component.

**Models:**

- `claude-haiku-5-5` for Ask Giannis.
- `claude-sonnet-5-5` for the JD Fit Report, which needs more reasoning.

**Routing:** start on **Vercel AI Gateway** (the site already runs on Vercel).

- It adds no markup on tokens, includes $5/month of free credit, and gives one key, a usage dashboard and spend controls.
- If Haiku 5.5 isn't in the free tier's model list, switch to `@ai-sdk/anthropic` with our own key and a monthly spend limit in the Anthropic Console. The switch changes one line, the model reference.

**Grounding:** no vector database.

- The whole corpus (about 20K tokens, built from the content collections in ADR-0004) goes into a cached system prompt.
- Answers cite section ids that link to the exact page section.
- Questions the content can't answer get a refusal that points to the contact options.

**Guards** (the baseline; [ADR-0011](0011-ai-security-and-cost-guards.md) replaces this list with a full threat model and guard layers):

- a per-IP rate limit;
- `maxOutputTokens` per answer;
- caps on message length and history length;
- the spend limit (Gateway or Anthropic Console);
- `maxDuration` on the route.

**Quality:**

- Vitest evals with a mocked model cover tool routing, refusals and guard behaviour.
- `@posthog/ai` records cost, latency and errors per conversation.

### Expected cost

Haiku 5.5 costs $0.10 per 1M input tokens and $0.50 per 1M output tokens.

- With a cached 20K-token system prompt and about 400 output tokens, one answer costs about $0.0005 (about $0.0025 when the cache is cold).
- 1,000 answers a month cost roughly $0.50–$2.50.
- The cost risk is abuse, not normal use. The guards above cover that.

### Options considered

- **Anthropic SDK directly, hand-built streaming:** full control, but we'd rebuild the streaming protocol, tool-call UI state and client hook that `useChat` already gives us.
- **AI Elements for the UI:** fast to build, but it looks like every other AI demo. The ChatDock is a craft signal.
- **RAG with embeddings:** unnecessary for a corpus this small. Revisit if the content grows past what fits in a cached prompt. ADR-0010 adds RAG for a larger corpus, the repo's engineering history, and keeps this decision for the profile.

## Consequences

**Positive**

- Streaming, tool calls, stop/retry and typed message parts come from the SDK. The effort goes into the UX and the guards.
- The provider can change with a one-line edit.
- Costs stay at cents per month for normal traffic, with hard caps for abuse.

**Negative / risks**

- Public endpoints invite abuse. The guards are required, not optional, and ship in the same PR as the route.
- Model output can be wrong. The grounding rules, citations and evals reduce this. The UI marks sourced and inferred statements differently.
- Vercel AI Gateway is another dependency. The fallback is a direct provider.

**Follow-ups**

- Check whether Haiku 5.5 is in the AI Gateway free tier before the chat PR.
- Choose the rate-limit store (Vercel Firewall rule or a free Upstash Redis) when implementing the route. Decided by ADR-0011: Upstash Redis, which also holds the spend breaker and the answer cache.
