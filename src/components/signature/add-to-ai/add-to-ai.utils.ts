interface AiClient {
  readonly name: string;
  readonly code: string;
  readonly codeLabel: string;
  readonly steps: readonly string[];
}

const SERVER_NAME = 'giannis';

// Steps checked against each client's docs on 2026-12-27.
export const buildAiClients = (mcpUrl: string): readonly AiClient[] => [
  {
    name: 'Claude Code',
    code: `claude mcp add --transport http ${SERVER_NAME} ${mcpUrl}`,
    codeLabel: 'Claude Code command',
    steps: [],
  },
  {
    name: 'Claude Desktop',
    code: mcpUrl,
    codeLabel: 'server URL for Claude Desktop',
    steps: [
      'Open claude.ai/customize/connectors. The desktop app uses the same connectors.',
      'Add a custom connector and paste this URL. On Team and Enterprise, an owner adds it in Organization settings.',
      'Choose “No sign-in”, then add it.',
    ],
  },
  {
    name: 'Cursor',
    code: JSON.stringify({ mcpServers: { [SERVER_NAME]: { url: mcpUrl } } }, null, 2),
    codeLabel: 'Cursor config',
    steps: [
      'In Cursor (now Grok Build), open ~/.cursor/mcp.json, or .cursor/mcp.json for one project.',
      `Paste this. If the file already lists servers, add only the “${SERVER_NAME}” entry.`,
    ],
  },
  {
    name: 'ChatGPT',
    code: mcpUrl,
    codeLabel: 'server URL for ChatGPT',
    steps: [
      'As an admin or owner of a Business, Enterprise or Edu workspace, open chatgpt.com/plugins.',
      'Select +, then “Add custom MCP server”. Enter a name and paste this URL.',
      'Choose no authentication, accept the risk warning, then select “Create as a plugin”.',
    ],
  },
];
