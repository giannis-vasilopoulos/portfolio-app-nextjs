import { profile } from 'content-collections';
import { getAgentTools } from 'lib/agent/tools';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { describe, expect, it } from 'vitest';
import { POST } from '../route';

// As under `next start`: the URL names the server's own hostname, the Host header the public one.
const URL_UNDER_TEST = 'http://localhost:3000/api/mcp';
const MODERN_VERSION = '2026-07-28';

const send = (body: unknown, headers: Record<string, string> = {}): Promise<Response> =>
  POST(
    new Request(URL_UNDER_TEST, {
      method: 'POST',
      headers: {
        host: 'preview.example.com',
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        ...headers,
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

const sendModern = (method: string, params: Record<string, unknown> = {}): Promise<Response> =>
  send(
    {
      jsonrpc: '2.0',
      id: 1,
      method,
      params: {
        ...params,
        _meta: {
          'io.modelcontextprotocol/protocolVersion': MODERN_VERSION,
          'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1.0.0' },
          'io.modelcontextprotocol/clientCapabilities': {},
        },
      },
    },
    {
      'mcp-protocol-version': MODERN_VERSION,
      'mcp-method': method,
      ...(typeof params.name === 'string' && { 'mcp-name': params.name }),
    },
  );

const sendWithoutHost = (origin: string): Promise<Response> =>
  POST(new Request(URL_UNDER_TEST, { method: 'POST', headers: { origin }, body: '{}' }));

const LIST_TOOLS = { jsonrpc: '2.0', id: 1, method: 'tools/list' };

describe('POST /api/mcp', () => {
  it('lists the read-only tools to a 2026-07-28 client', async () => {
    const response = await sendModern('tools/list');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');

    const annotations = { readOnlyHint: true };
    expect(await response.json()).toMatchObject({
      result: {
        tools: [
          { name: 'get_profile', annotations },
          { name: 'get_experience', annotations },
          { name: 'get_cv', annotations },
          { name: 'list_case_studies', annotations },
        ],
      },
    });
  });

  it.each(['get_cv', 'list_case_studies'])(
    'returns the same %s data as text and as structured content',
    async (toolName) => {
      const tools = getAgentTools({ profile, caseStudies: getPublishedCaseStudies() });
      const data = tools.find(({ name }) => name === toolName)?.result;
      const response = await sendModern('tools/call', { name: toolName, arguments: {} });
      expect(await response.json()).toMatchObject({
        result: {
          content: [{ type: 'text', text: JSON.stringify(data) }],
          structuredContent: data,
        },
      });
    },
  );

  it('answers the initialize handshake of a 2025 client', async () => {
    const response = await send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'test', version: '1.0.0' },
      },
    });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('"protocolVersion":"2025-11-25"');
  });

  it('says the tool list never changes', async () => {
    expect(await (await sendModern('server/discover')).json()).toMatchObject({
      result: { capabilities: { tools: { listChanged: false } } },
    });
  });

  it('refuses to hold a subscription stream open', async () => {
    const response = await sendModern('subscriptions/listen', {
      notifications: { toolsListChanged: true },
    });
    expect(await response.text()).toContain('Subscription limit reached');
  });

  it.each([
    ['a foreign site', 'https://evil.example', 403],
    ['an opaque origin', 'null', 403],
    ['the site', 'https://giannis-vasilopoulos.com', 200],
    ['its own deployment', 'https://preview.example.com', 200],
  ])('answers a browser on %s (%s) with %i', async (_, origin, status) => {
    expect((await send(LIST_TOOLS, { origin })).status).toBe(status);
  });

  it('trusts only the site when the Host header is missing', async () => {
    expect((await sendWithoutHost('http://null')).status).toBe(403);
    expect((await sendWithoutHost('https://giannis-vasilopoulos.com')).status).not.toBe(403);
  });

  it.each([
    ['a batch', [LIST_TOOLS, LIST_TOOLS], 400],
    ['a batch after whitespace', ` \n${JSON.stringify([LIST_TOOLS])}`, 400],
    ['malformed JSON', '{', 400],
    ['a body over 32 KB', { ...LIST_TOOLS, params: { pad: 'x'.repeat(40 * 1024) } }, 413],
  ])('rejects %s', async (_, body, status) => {
    expect((await send(body)).status).toBe(status);
  });
});
