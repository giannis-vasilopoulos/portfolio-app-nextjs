import { expect, test } from '@playwright/test';
import { getAxeViolations } from './axe';
import { followNavLink, openSiteNav } from './site-nav';

for (const width of [320, 390]) {
  test(`the menu leads to About and Contact at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const popup = page.getByRole('dialog', { name: 'Menu' });
    const contact = page.getByRole('heading', { level: 2, name: /build something precise/ });

    await followNavLink(page, 'About');
    await expect(page).toHaveURL(/\/about$/);
    await expect(popup).toBeHidden();

    const nav = await openSiteNav(page);
    await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await nav.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(popup).toBeHidden();
    // The focus going back to the button must not pull the page away from the section.
    await expect(page.getByRole('banner').getByRole('button', { name: 'Menu' })).toBeFocused();
    await expect(contact).toBeInViewport();
  });
}

test('a tap outside closes the menu, and from 768px up it is gone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about');
  const popup = page.getByRole('dialog', { name: 'Menu' });
  await openSiteNav(page);
  await expect(popup).toBeVisible();
  await page.mouse.click(195, 700);
  await expect(popup).toBeHidden();
  await expect(page).toHaveURL(/\/about$/);

  await openSiteNav(page);
  await expect(popup).toBeVisible();
  await page.setViewportSize({ width: 768, height: 844 });
  await expect(popup).toBeHidden();
  await expect(page.getByRole('banner').getByRole('link', { name: 'About' })).toBeVisible();
});

test('Back closes an open menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await openSiteNav(page);
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the open menu has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await openSiteNav(page);
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCSS('opacity', '1');
    // Base UI's focus guards are nameless buttons in WebKit: they hand focus on as soon as they get it.
    expect(await getAxeViolations(page, '[data-base-ui-focus-guard]')).toEqual([]);
  });
}
