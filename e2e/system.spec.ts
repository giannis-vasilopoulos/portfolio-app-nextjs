import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('system preview renders on the App Router shell', async ({ page }) => {
  await page.goto('/system');
  await expect(page).toHaveTitle('Design System — Giannis Vasilopoulos');
  await expect(page.getByRole('heading', { level: 1, name: 'Design System' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://giannis-vasilopoulos.com/system',
  );
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`system preview has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/system');
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(violations).toEqual([]);
  });
}
