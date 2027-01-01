import { expect, test } from '@playwright/test';

test('sitemap.xml lists the indexable pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('xml');

  const xml = await response.text();
  expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  expect(xml).toContain('<loc>https://giannis-vasilopoulos.com/</loc>');
  expect(xml).toContain('<loc>https://giannis-vasilopoulos.com/about</loc>');
  expect(xml).toContain(
    '<loc>https://giannis-vasilopoulos.com/work/agent-readable-portfolio</loc>',
  );
  expect(xml).not.toContain('/system');
  expect(xml, 'a draft').not.toContain('/work/svenskafans-rebuild');
});

test('robots.txt points crawlers at the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://giannis-vasilopoulos.com/sitemap.xml');
});

test('robots.txt blocks AI training crawlers but not search', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(
    'User-Agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes, ai-train=no\n',
  );
  const training = [
    'GPTBot',
    'ClaudeBot',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
    'Meta-ExternalAgent',
  ];
  expect(robots).toContain(
    `${training.map((bot) => `User-Agent: ${bot}`).join('\n')}\nDisallow: /\n`,
  );
});

test('pages share the generated Open Graph image', async ({ page, request }) => {
  await page.goto('/about');
  const imageUrl = await page.locator('meta[property="og:image"]').getAttribute('content');
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    'content',
    'Giannis Vasilopoulos — Lead Frontend Engineer · Frontend Architecture',
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    imageUrl ?? '',
  );

  const { pathname, search } = new URL(imageUrl ?? '');
  expect(pathname).toBe('/opengraph-image');
  const response = await request.get(`${pathname}${search}`);
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toBe('image/png');
});

test('pages link the GV favicon, SVG icon and Apple touch icon', async ({ page, request }) => {
  await page.goto('/about');
  const icons = [
    { link: 'link[rel="icon"][href^="/favicon.ico"]', type: 'image/x-icon' },
    { link: 'link[rel="icon"][href^="/icon.svg"]', type: 'image/svg+xml' },
    { link: 'link[rel="apple-touch-icon"][href^="/apple-icon.png"]', type: 'image/png' },
  ];
  await Promise.all(
    icons.map(async ({ link, type }) => {
      const href = await page.locator(link).getAttribute('href');
      const response = await request.get(href ?? '');
      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toBe(type);
    }),
  );
});
