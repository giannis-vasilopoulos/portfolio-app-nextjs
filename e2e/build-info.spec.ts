import { expect, test } from '@playwright/test';

// The Go route handler (app/api/build-info/route.go, ADR-0008), through Next's routing.

test('GET /api/build-info returns the deployment metadata', async ({ request }) => {
  const response = await request.get('/api/build-info');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(response.headers()['cache-control']).toContain('s-maxage=3600');
  expect(await response.json()).toEqual({
    commit: expect.stringMatching(/^(local|[0-9a-f]{7})$/),
    env: expect.stringMatching(/^(development|preview|production)$/),
    region: expect.any(String),
    goVersion: expect.stringMatching(/^go1\.\d+/),
  });
});

test('HEAD and OPTIONS are answered automatically, other methods get 405', async ({ request }) => {
  const head = await request.head('/api/build-info');
  expect(head.status()).toBe(200);
  expect(await head.body()).toHaveLength(0);

  const options = await request.fetch('/api/build-info', { method: 'OPTIONS' });
  expect(options.status()).toBe(204);
  expect(options.headers().allow).toBe('GET, HEAD, OPTIONS');

  const post = await request.post('/api/build-info');
  expect(post.status()).toBe(405);
});
