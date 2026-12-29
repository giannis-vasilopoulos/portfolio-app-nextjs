import { expect, test } from '@playwright/test';

for (const width of [320, 390]) {
  test(`the header menu switches the view and back at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/about');
    const header = page.getByRole('banner');
    const heading = page.getByRole('heading', { level: 1, name: 'Agent View' });
    // An open menu in the snapshot would hang over the sweep.
    await page.evaluate(() => {
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (options) => {
        document.body.dataset.menus = String(document.querySelectorAll('[role=menu]').length);
        return start(options);
      };
    });

    await header.getByRole('button', { name: 'View as: Human' }).click();
    await page.getByRole('menuitemradio', { name: 'Agent' }).click();
    await expect(heading).toBeVisible();
    const trigger = header.getByRole('button', { name: 'View as: Agent' });
    await expect(trigger).toBeFocused();
    await expect(page.locator('body')).toHaveAttribute('data-menus', '0');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);

    await trigger.click();
    await page.getByRole('menuitemradio', { name: 'Human' }).click();
    await expect(heading).toBeHidden();
    await expect(header.getByRole('button', { name: 'View as: Human' })).toBeFocused();
  });
}

test('from 768px up the toggle replaces the menu', async ({ page }) => {
  const header = page.getByRole('banner');
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto('/about');
  await expect(header.getByRole('button', { name: /^View as/ })).toBeVisible();
  await expect(header.getByRole('radiogroup')).toBeHidden();

  await page.setViewportSize({ width: 768, height: 900 });
  await expect(header.getByRole('button', { name: /^View as/ })).toBeHidden();
  await expect(header.getByRole('radiogroup', { name: 'View as' })).toBeVisible();
});
