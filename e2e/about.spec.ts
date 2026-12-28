import { expect, test } from '@playwright/test';
import { getAxeViolations } from './axe';
import { openSiteNav } from './site-nav';

test('about shows the bio, experience and stack inside the site chrome', async ({ page }) => {
  await page.goto('/about');
  await expect(page).toHaveTitle('About — Giannis Vasilopoulos');
  await expect(page.getByRole('heading', { level: 1, name: 'Giannis Vasilopoulos' })).toBeVisible();
  await expect(page.getByText(/^Lead Frontend Engineer with \d+ years/)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Experience & stack' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Experience' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  const nav = await openSiteNav(page);
  await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://giannis-vasilopoulos.com/about',
  );
});

test('about carries ProfilePage JSON-LD for the person', async ({ page }) => {
  await page.goto('/about');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data: unknown = JSON.parse(json ?? '');

  expect(data).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: 'Giannis Vasilopoulos',
      knowsAbout: expect.arrayContaining(['TypeScript']),
    },
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`about has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/about');
    expect(await getAxeViolations(page)).toEqual([]);
  });
}

test('timeline rails finish drawing on a tall screen, where the page ends early', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1400 });
  await page.goto('/about');
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  );
  const lastRail = page.locator('.gv-spine:visible').last();
  await expect(lastRail).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});
