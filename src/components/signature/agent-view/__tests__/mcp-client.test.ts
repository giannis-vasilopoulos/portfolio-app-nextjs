import { afterEach, expect, it, vi } from 'vitest';
import { POST } from '../../../../../app/api/mcp/route';
import { createRequest, sendRequest } from '../mcp-client';

afterEach(() => vi.unstubAllGlobals());

const stubReply = (body: string): void => {
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(body)));
};

const request = createRequest({ id: 3, method: 'tools/call', toolName: 'get_cv' });

it('repeats the version, method and tool of the body in the headers', async () => {
  stubReply('{"jsonrpc":"2.0","id":3,"result":{}}');
  await sendRequest(request);

  const [, init] = vi.mocked(fetch).mock.calls[0];
  const headers = new Headers(init?.headers);
  expect(headers.get('mcp-method')).toBe(request.method);
  expect(headers.get('mcp-name')).toBe('get_cv');
  expect(request.params).toHaveProperty(
    ['_meta', 'io.modelcontextprotocol/protocolVersion'],
    headers.get('mcp-protocol-version'),
  );
});

it.each([
  ['an HTML error page', '<html>', 'is not valid JSON'],
  ['JSON that is not JSON-RPC', '{"message":"MCP server running"}', 'Not a JSON-RPC reply'],
])('rejects %s', async (_, body, message) => {
  stubReply(body);

  await expect(sendRequest(request)).rejects.toThrow(message);
});

it.each([
  ['server/discover', undefined, 'supportedVersions'],
  ['tools/list', undefined, 'tools'],
  ['tools/call', 'get_cv', 'structuredContent'],
])('gets a result for %s from the real route', async (method, toolName, key) => {
  vi.stubGlobal('fetch', (path: string, init: RequestInit) =>
    POST(new Request(new URL(path, 'http://localhost:3000'), init)),
  );

  const reply = await sendRequest(createRequest({ id: 1, method, toolName }));
  expect(reply.result).toHaveProperty(key);
});
