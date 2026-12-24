import { expect, test } from '@playwright/test';
import type { APIRequestContext, APIResponse } from '@playwright/test';

const SITE_URL = 'https://giannis-vasilopoulos.com';

const expectAllOk = async (request: APIRequestContext, paths: readonly string[]): Promise<void> => {
  const statuses = await Promise.all(
    paths.map(async (path) => [path, (await request.get(path)).status()]),
  );
  expect(statuses).toEqual(paths.map((path) => [path, 200]));
};

test('llms.txt is a plain-text index whose site links all resolve', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');

  const urls = [...(await response.text()).matchAll(/\]\((.+?)\)/g)].map(([, url]) => new URL(url));
  const paths = urls.filter(({ origin }) => origin === SITE_URL).map(({ pathname }) => pathname);
  expect(paths).toEqual(['/cv.md', '/', '/about', '/.well-known/mcp/server-card.json']);

  await expectAllOk(request, paths);
});

test('cv.md serves the whole profile as markdown', async ({ request }) => {
  const response = await request.get('/cv.md');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');

  const markdown = await response.text();
  expect(markdown).toMatch(/^# Giannis Vasilopoulos/);
  expect(markdown).toContain('## Experience');
  expect(markdown).toContain('## Education');
});

for (const path of ['/', '/about']) {
  test(`${path} answers in markdown or HTML by Accept`, async ({ request }) => {
    const markdown = await request.get(path, { headers: { accept: 'text/markdown' } });
    expect(markdown.headers()['content-type']).toBe('text/markdown; charset=utf-8');
    expect(markdown.headers().vary).toMatch(/\baccept\b(?!-)/i);
    expect(await markdown.text()).toMatch(/^# Giannis Vasilopoulos/);

    const html = await request.get(path, { headers: { accept: 'text/html' } });
    expect(html.headers()['content-type']).toContain('text/html');
  });
}

test('the API catalog is a linkset whose targets resolve', async ({ request }) => {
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
});

test('the MCP server lists its tools over HTTP, to its own origin only', async ({
  request,
  baseURL,
}) => {
  const listTools = (origin: string): Promise<APIResponse> =>
    request.post('/api/mcp', {
      headers: { accept: 'application/json, text/event-stream', origin },
      data: { jsonrpc: '2.0', id: 1, method: 'tools/list' },
    });

  const response = await listTools(new URL(baseURL ?? '').origin);
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('"name":"get_profile"');

  expect((await listTools('https://evil.example')).status()).toBe(403);
  expect((await request.get('/api/mcp')).status()).toBe(405);
});
