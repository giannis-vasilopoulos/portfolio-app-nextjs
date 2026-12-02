## Portfolio Website using Next.js, React, Emotion & Contentful

[![Storybook](https://img.shields.io/badge/Storybook-live-FF4785?logo=storybook&logoColor=white)](https://storybook.giannis-vasilopoulos.com)

## AI-assisted workflow

This repo is built with AI coding agents (Claude Code), with guardrails that keep their output small, reviewable and on-architecture.

- **Codebase knowledge graph:** [graphify](https://graphify.com) maps the code into a local graph in `graphify-out/` (gitignored). Agents query it before grepping or reading files, which is faster and uses fewer tokens.
- **Agent rules:** [`AGENTS.md`](AGENTS.md) tells every agent to read the bundled Next.js docs before writing code and to use the graph first. A Claude Code hook in [`.claude/settings.json`](.claude/settings.json) points the agent to the graph before every search.
- **Small PRs:** every PR stays at or under 200 changed lines (tests, docs and generated files excluded), so each one can be reviewed in full.
- **Decisions on record:** architecture choices are written up as ADRs in [`docs/adr/`](docs/adr/).

To build or refresh the graph (needs [graphify](https://graphify.com) installed):

```bash
graphify update . && graphify label . --missing-only && graphify export wiki
```
