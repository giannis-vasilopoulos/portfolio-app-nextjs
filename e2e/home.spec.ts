import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home renders the App Router sections inside the site chrome', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Giannis Vasilopoulos');
  await expect(page.getByRole('heading', { level: 1, name: 'Giannis Vasilopoulos' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Proof' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Experience' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: /build something precise/ }),
  ).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://giannis-vasilopoulos.com',
  );
});

test('Get in touch jumps to the contact section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Get in touch' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(
    page.getByRole('heading', { level: 2, name: /build something precise/ }),
  ).toBeInViewport();
});

test('home carries WebSite JSON-LD authored by the person', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data: unknown = JSON.parse(json ?? '');

  expect(data).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: 'https://giannis-vasilopoulos.com/',
    author: { '@type': 'Person', name: 'Giannis Vasilopoulos' },
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`home has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    // Axe would read a proof value mid-settle (M4 plays on first paint).
    await expect(page.locator('.settle').last()).toHaveCSS('opacity', '1');
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(violations).toEqual([]);
  });
}
