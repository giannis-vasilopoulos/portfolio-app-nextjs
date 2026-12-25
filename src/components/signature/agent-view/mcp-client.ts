import type { McpReply, McpRequest } from './agent-view.types';

const PROTOCOL_VERSION = '2026-07-28';

interface CreateRequestParams {
  readonly id: number;
  readonly method: string;
  readonly toolName: string | undefined;
}

export const createRequest = ({ id, method, toolName }: CreateRequestParams): McpRequest => ({
  jsonrpc: '2.0',
  id,
  method,
  params: {
    ...(toolName && { name: toolName, arguments: {} }),
    _meta: {
      'io.modelcontextprotocol/protocolVersion': PROTOCOL_VERSION,
      'io.modelcontextprotocol/clientInfo': { name: 'agent-view', version: '1.0.0' },
      'io.modelcontextprotocol/clientCapabilities': {},
    },
  },
});

const isReply = (body: unknown): body is McpReply =>
  typeof body === 'object' && body !== null && ('result' in body || 'error' in body);

export const sendRequest = async (request: McpRequest): Promise<McpReply> => {
  const { method, params } = request;
  const response = await fetch('/api/mcp', {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      'MCP-Protocol-Version': PROTOCOL_VERSION,
      'Mcp-Method': method,
      ...(params.name && { 'Mcp-Name': params.name }),
    },
    body: JSON.stringify(request),
  });
  const body: unknown = await response.json();

  if (!isReply(body)) throw new Error('Not a JSON-RPC reply');

  return body;
};
