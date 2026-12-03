import { expect, test } from '@playwright/test';

test('sitemap.xml lists the indexable pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('xml');

  const xml = await response.text();
  expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  expect(xml).toContain('<loc>https://giannis-vasilopoulos.com/</loc>');
  expect(xml).not.toContain('/system');
});

test('robots.txt points crawlers at the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://giannis-vasilopoulos.com/sitemap.xml');
});
