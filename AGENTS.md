<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## graphify knowledge graph

This repo uses a [graphify](https://graphify.com) knowledge graph in `graphify-out/` (code structure, communities, cross-file relationships). It is local only (gitignored); build it with `graphify update . && graphify label . --missing-only && graphify export wiki` if it's missing. Use it before raw search: it is faster and cheaper than grepping and reading files.

- For a codebase question, run `graphify query "<question>"` before the first grep, search or source-file read. Use `graphify explain "<concept>"` for one concept and `graphify path "<A>" "<B>"` for how two things connect. Read raw files only for lines the graph already located.
- Use `graphify-out/wiki/index.md` for broad navigation and `graphify-out/GRAPH_REPORT.md` for architecture overviews.
- Put these rules in every subagent prompt that explores code.
- After changing code, run `graphify update . && graphify label . --missing-only && graphify export wiki` (`--missing-only` keeps existing community names) so the local graph stays current. Nothing to commit.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
