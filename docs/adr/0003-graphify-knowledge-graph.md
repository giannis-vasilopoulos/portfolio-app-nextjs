# ADR-0003: Commit a graphify knowledge graph and publish it at `/graph`

- **Status:** Superseded by option A on 2026-11-28 (the graph is no longer committed, see the last amendment)
- **Date:** 2026-11-28
- **Related:** [ADR-0002](0002-toolchain-and-quality-gates.md), [docs/redesign/README.md](../redesign/README.md)

## Context

Most code in this repo is written with AI agents. Before changing code, an agent has to find the relevant files, and doing that with grep and full-file reads is slow and spends a lot of tokens.

[graphify](https://graphify.com) builds a knowledge graph of the repo (AST extraction for code, plus LLM-named communities) and answers questions with `graphify query`, `explain` and `path`. It writes everything to `graphify-out/`.

This repo is also a portfolio. The redesign brief plans a `/workflow` page that shows how the site is built with AI, and graphify is part of that story. A setup that lives only on one machine shows nothing to a visitor.

### Options considered

| Option                                                  | Pros                                                                                           | Cons                                                                                   |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **A. Local only** (`graphify-out/` ignored)             | No churn in git history.                                                                       | Invisible to visitors and to other clones. Agent rules live outside the repo.          |
| **B. Commit everything in `graphify-out/`**             | Simplest.                                                                                      | Commits caches, dated backups and machine-local build state (file mtimes, scan state). |
| **C. Commit the shared outputs only, publish the HTML** | Clones can query the graph right away. GitHub renders the wiki. Visitors can explore `/graph`. | `graph.json` is rewritten whole on every build, so PRs carry a large generated diff.   |

## Decision

Adopt **option C**.

- **Committed:** `graph.json`, `GRAPH_REPORT.md`, `wiki/`, and `.graphify_labels.json` with its `.sig` (so `graphify label --missing-only` keeps curated community names on any clone).
- **Ignored:** `cache/`, dated backups, `.graphify_root`, `manifest.json` and other build state. `graphify-out/**` is marked `linguist-generated` so GitHub collapses its diffs.
- **Agent wiring:** the graphify rules go in `AGENTS.md` (which `CLAUDE.md` imports), and the graphify `PreToolUse` hook goes in the committed `.claude/settings.json` with the bare `graphify` command, not a machine path.
- **Refresh:** after code changes, run `graphify update .`, `graphify label . --missing-only`, `graphify export wiki`, and commit the result with the change.
- **`/graph` page:** copy the generated `graph.html` to `public/graph.html` and map `/graph` to it with a `next.config` rewrite. This avoids adding an App Router root layout before the planned App Router shell PR. The `/workflow` page can embed or link it later.

## Consequences

**Positive**

- Agents find code through the graph first, which cuts search time and tokens.
- Visitors and recruiters can see the tooling: the README section, the rendered wiki on GitHub, and the interactive `/graph` page.
- Any clone with graphify installed can query the graph without rebuilding it.

**Negative / risks**

- **Large generated diffs:** every refresh rewrites `graph.json`. It is excluded from the PR-size count as generated, and collapsed on GitHub.
- **Staleness:** the graph is only as fresh as the last refresh. `GRAPH_REPORT.md` records the commit it was built from.
- **Hook without graphify:** contributors without graphify installed get a failing (non-blocking) hook. Acceptable for a single-owner repo.
- **Third-party script on `/graph`:** `graph.html` loads `vis-network` from unpkg at a pinned version. If a Content Security Policy is added later, it must allow that origin or the script must be self-hosted.

## Amendment (2026-11-28): `/graph` page removed

The `/graph` page (`public/graph.html`, the `next.config` rewrite and `scripts/publish-graph.mjs`) was removed to keep the repo lean. The committed graph, report and wiki stay, and `pnpm graph` now only refreshes those. A visual of the graph can return later as part of the `/workflow` page.

## Amendment (2026-11-28): `graph.json` merge driver

Every refresh rewrites `graph.json`, so two open PRs always conflict on it. `.gitattributes` now sets `merge=graphify -diff` on it: graphify's merge driver writes the union of both graphs' nodes and edges, and `-diff` keeps the one-line file out of `git diff`. Each clone registers the driver once:

```bash
git config merge.graphify.driver "graphify merge-driver %O %A %B"
```

Without it, git falls back to a normal conflict; rerun `pnpm graph` after the rebase. Also corrected: `.graphify_root` holds the relative root (`.`), not an absolute path. It stays ignored because graphify infers the root without it.

## Amendment (2026-11-28): graph no longer committed (option A)

Committing the graph cost more than it gave. Every PR carried a `graphify-out/` refresh, so the real change was buried in generated diffs, two open PRs always touched the same files, and the merge driver needed a one-time setup per clone. With the `/graph` page gone, no visitor saw the committed files either.

`graphify-out/` is now fully gitignored and `.gitattributes` (which held only the graphify rules) is deleted. The agent rules in `AGENTS.md` and the `PreToolUse` hook stay: each clone builds its own graph with `pnpm graph`, and the hook and queries work against that local copy. Curated community names (`.graphify_labels.json`) are now local too, so a fresh clone gets newly generated names.

## Amendment (2026-12-02): `pnpm graph` script dropped

The `graph` script in `package.json` only chained three graphify commands, so it is removed. `AGENTS.md` and the README now give the commands directly:

```bash
graphify update . && graphify label . --missing-only && graphify export wiki
```

Earlier amendments that mention `pnpm graph` mean this command.
