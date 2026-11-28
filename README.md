## Portfolio Website using Next.js, React, Emotion & Contentful

## AI-assisted workflow

This repo is built with AI coding agents (Claude Code), with guardrails that keep their output small, reviewable and on-architecture.

- **Codebase knowledge graph:** [graphify](https://graphify.com) maps the code into a graph committed in [`graphify-out/`](graphify-out/). Agents query it before grepping or reading files, which is faster and uses fewer tokens. Browse it as a [wiki](graphify-out/wiki/index.md) or read the [architecture report](graphify-out/GRAPH_REPORT.md).
- **Agent rules:** [`AGENTS.md`](AGENTS.md) tells every agent to read the bundled Next.js docs before writing code and to use the graph first. A Claude Code hook in [`.claude/settings.json`](.claude/settings.json) points the agent to the graph before every search.
- **Small PRs:** every PR stays at or under 200 changed lines (tests, docs and generated files excluded), so each one can be reviewed in full.
- **Decisions on record:** architecture choices are written up as ADRs in [`docs/adr/`](docs/adr/).

To refresh the graph after code changes (needs [graphify](https://graphify.com) installed):

```bash
pnpm graph   # update graph, name new communities, rebuild wiki
```

Once per clone, register the merge driver so parallel PRs don't conflict on `graph.json`:

```bash
git config merge.graphify.driver "graphify merge-driver %O %A %B"
```
