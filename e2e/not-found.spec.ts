import { expect, test } from '@playwright/test';
import { getAxeViolations } from './axe';
import { openSiteNav } from './site-nav';

test('an unknown URL answers 404 inside the site chrome', async ({ page }) => {
  const response = await page.goto('/nope');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found — Giannis Vasilopoulos');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', 'noindex');
  await expect(
    page.getByRole('heading', { level: 1, name: 'This page isn’t on the drawing.' }),
  ).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(await openSiteNav(page)).toBeVisible();
});

test('the 404 page has no Agent View controls', async ({ page }) => {
  await page.goto('/nope');
  await expect(page.getByRole('button', { name: /^CV/ })).toBeVisible();
  await expect(page.getByRole('radiogroup', { name: 'View as' })).toBeHidden();
  await expect(page.getByRole('button', { name: /^View as/ })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Agent View' })).toBeHidden();
});

test('the 404 links lead back into the site, where Agent View works again', async ({ page }) => {
  await page.goto('/nope');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.getByRole('button', { name: 'Agent View' })).toBeVisible();
  await page.goto('/nope');
  await main.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL('/#contact');
  await expect(page.locator('#contact')).toBeInViewport();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the 404 page has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/nope');
    expect(await getAxeViolations(page)).toEqual([]);
  });
}
