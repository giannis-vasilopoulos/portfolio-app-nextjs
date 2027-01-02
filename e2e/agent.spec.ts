import { expect, test } from '@playwright/test';
import type { APIRequestContext, APIResponse } from '@playwright/test';

const SITE_URL = 'https://giannis-vasilopoulos.com';

const expectAllOk = async (request: APIRequestContext, paths: readonly string[]): Promise<void> => {
  const statuses = await Promise.all(
    paths.map(async (path) => [path, (await request.get(path)).status()]),
  );
  expect(statuses).toEqual(paths.map((path) => [path, 200]));
};

const listTools = (request: APIRequestContext, origin: string): Promise<APIResponse> =>
  request.post('/api/mcp', {
    headers: { accept: 'application/json, text/event-stream', origin },
    data: { jsonrpc: '2.0', id: 1, method: 'tools/list' },
  });

test(
  'llms.txt is a plain-text index whose site links all resolve',
  { tag: '@live' },
  async ({ request }) => {
    const response = await request.get('/llms.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');

    const urls = [...(await response.text()).matchAll(/\]\((.+?)\)/g)].map(
      ([, url]) => new URL(url),
    );
    const paths = urls.filter(({ origin }) => origin === SITE_URL).map(({ pathname }) => pathname);
    expect(paths).toEqual([
      '/cv.md',
      '/cv.pdf',
      '/',
      '/about',
      '/work/agent-readable-portfolio',
      '/.well-known/mcp/server-card.json',
    ]);

    await expectAllOk(request, paths);
  },
);

test('cv.md serves the whole profile as markdown', { tag: '@live' }, async ({ request }) => {
  const response = await request.get('/cv.md');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');

  const markdown = await response.text();
  expect(markdown).toMatch(/^# Giannis Vasilopoulos/);
  expect(markdown).toContain('## Experience');
  expect(markdown).toContain('## Education');
});

for (const [path, title] of [
  ['/', '# Giannis Vasilopoulos'],
  ['/about', '# Giannis Vasilopoulos'],
  ['/work/agent-readable-portfolio', '# An agent-readable portfolio'],
] as const) {
  test(`${path} answers in markdown or HTML by Accept`, { tag: '@live' }, async ({ request }) => {
    const markdown = await request.get(path, { headers: { accept: 'text/markdown' } });
    expect(markdown.headers()['content-type']).toBe('text/markdown; charset=utf-8');
    expect(markdown.headers().vary).toMatch(/\baccept\b(?!-)/i);
    expect((await markdown.text()).startsWith(title)).toBe(true);

    const html = await request.get(path, { headers: { accept: 'text/html' } });
    expect(html.headers()['content-type']).toContain('text/html');
  });
}

test(
  'the API catalog is a linkset whose targets resolve',
  { tag: '@live' },
  async ({ request }) => {
    const response = await request.get('/.well-known/api-catalog');
    expect(response.headers()['content-type']).toContain('application/linkset+json');

    const serverCard = '/.well-known/mcp/server-card.json';
    expect(await response.json()).toEqual({
      linkset: [
        {
          anchor: `${SITE_URL}/api/mcp`,
          'service-desc': [{ href: `${SITE_URL}${serverCard}`, type: 'application/json' }],
          'service-doc': [{ href: `${SITE_URL}/llms.txt`, type: 'text/plain' }],
        },
      ],
    });
    await expectAllOk(request, [serverCard, '/llms.txt']);
  },
);

test(
  'the MCP server lists its tools over HTTP, to its own origin only',
  { tag: '@live' },
  async ({ request, baseURL }) => {
    const response = await listTools(request, new URL(baseURL ?? '').origin);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('"name":"get_profile"');

    expect((await listTools(request, 'https://evil.example')).status()).toBe(403);
    expect((await request.get('/api/mcp')).status()).toBe(405);
  },
);

test('a WebMCP browser gets the tools the MCP server lists', async ({ page, request }) => {
  const registered: object[] = [];
  await page.exposeFunction('addTool', (tool: object) => registered.push(tool));
  await page.addInitScript(() => {
    Object.defineProperty(document, 'modelContext', {
      value: {
        registerTool: ({ name, title, description }: ModelContextTool): unknown =>
          Reflect.apply(Reflect.get(globalThis, 'addTool'), null, [{ name, title, description }]),
      },
    });
  });
  await page.goto('/');

  const body = await (await listTools(request, new URL(page.url()).origin)).text();
  // A 2025 client gets the reply as an SSE event.
  const reply: unknown = JSON.parse(body.slice(body.indexOf('{')));

  await expect(async () => {
    expect(registered).not.toEqual([]);
    expect(reply).toMatchObject({ result: { tools: registered } });
  }).toPass({ timeout: 5000 });
});

test('pages carry a WebMCP origin trial token for the live site', async ({ page }) => {
  await page.goto('/about');
  const token = await page
    .locator('head > meta[http-equiv="origin-trial"]')
    .getAttribute('content');

  // Version (1 byte), signature (64) and length (4) come before the JSON payload.
  const payload: unknown = JSON.parse(
    Buffer.from(token ?? '', 'base64')
      .subarray(69)
      .toString('utf8'),
  );
  expect(payload).toMatchObject({ origin: `${SITE_URL}:443`, feature: 'WebMCP' });
});
