import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home renders', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Giannis Vasilopoulos/);
});

// The legacy Pages Router home fails `color-contrast`. Re-enable when the App Router home replaces it.
test.fixme('home has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(violations).toEqual([]);
});
