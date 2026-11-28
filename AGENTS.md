<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

## graphify knowledge graph

This repo ships a [graphify](https://graphify.com) knowledge graph in `graphify-out/` (code structure, communities, cross-file relationships). Use it before raw search: it is faster and cheaper than grepping and reading files.

- For a codebase question, run `graphify query "<question>"` before the first grep, search or source-file read. Use `graphify explain "<concept>"` for one concept and `graphify path "<A>" "<B>"` for how two things connect. Read raw files only for lines the graph already located.
- Use `graphify-out/wiki/index.md` for broad navigation and `graphify-out/GRAPH_REPORT.md` for architecture overviews.
- Put these rules in every subagent prompt that explores code.
- After changing code, run `pnpm graph` (graph update, `label --missing-only` to keep existing community names, wiki export, and publish to `/graph`). Commit the refreshed `graphify-out/` and `public/graph.html` with the change.
- `graphify-out/graph.json` is rewritten whole on every build, so a large diff to it is expected. It is generated and does not count toward the PR-size limit.
