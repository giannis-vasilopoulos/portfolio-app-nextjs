# MCP server: develop, test, maintain

- Route: `app/api/mcp/route.ts`. Tools: `src/lib/agent/tools.ts`, shared with WebMCP.
- Why it's built this way: [ADR-0014](adr/0014-mcp-server-sdk-v2.md) (SDK, both protocol versions), [ADR-0011](adr/0011-ai-security-and-cost-guards.md) (guards).

## Add or change a tool

1. Edit `getAgentTools`. The route and WebMCP pick it up.
2. Update the tests, stories and use cases that name the tools: `git grep -l get_cv`.
3. A tool that takes input, spends money or returns private data needs ADR-0011's guards first.

## Test

Every PR runs the Vitest route tests and `e2e/agent.spec.ts`. To check by hand, start `pnpm dev` and use the [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) (Node 24.22.1 or later):

```bash
npx -y @modelcontextprotocol/inspector@2.21.0 --cli http://localhost:3000/api/mcp \
  --transport http --protocol-era modern --method tools/list --strict
```

- 2025 clients: `--protocol-era legacy`.
- Call a tool: `--method tools/call --tool-name get_cv`, without `--strict`.
- Web UI: `npx -y @modelcontextprotocol/inspector@2.21.0`.

## Upgrade `@modelcontextprotocol/server`

1. Read the changelog and run the tests.
2. Run the [conformance](https://github.com/modelcontextprotocol/conformance) scenarios that apply here. The full suite fails by design: it expects test tools, prompts and resources this server doesn't have.

   ```bash
   npx -y @modelcontextprotocol/conformance@0.2.0 server --url http://localhost:3000/api/mcp --scenario tools-list
   npx -y @modelcontextprotocol/conformance@0.2.0 server --url http://localhost:3000/api/mcp --scenario http-header-validation
   npx -y @modelcontextprotocol/conformance@0.2.0 server --url http://localhost:3000/api/mcp --scenario server-initialize --spec-version 2025-11-25
   ```

3. After the deploy, run the Inspector's `tools/list` against `https://giannis-vasilopoulos.com/api/mcp`.

Don't load test production: each call costs function time.
