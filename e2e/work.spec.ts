import { expect, test } from '@playwright/test';

for (const [kind, slug] of [
  ['draft', 'svenskafans-rebuild'],
  ['unknown', 'nope'],
] as const) {
  test(`a case study with a ${kind} slug answers 404`, async ({ page }) => {
    const response = await page.goto(`/work/${slug}`);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'This page isn’t on the drawing.' }),
    ).toBeVisible();
  });
}
