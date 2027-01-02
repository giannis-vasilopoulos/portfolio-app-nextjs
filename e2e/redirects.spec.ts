import { expect, test } from '@playwright/test';

test.skip(!process.env.LIVE_URL, 'only the live domain redirects');

for (const origin of [
  'http://giannis-vasilopoulos.com',
  'https://www.giannis-vasilopoulos.com',
  'http://www.giannis-vasilopoulos.com',
]) {
  test(`${origin} redirects to the site, path kept`, { tag: '@live' }, async ({ request }) => {
    const response = await request.get(`${origin}/about`, { maxRedirects: 0 });
    expect([301, 308]).toContain(response.status());
    expect(response.headers().location).toBe('https://giannis-vasilopoulos.com/about');
  });
}
