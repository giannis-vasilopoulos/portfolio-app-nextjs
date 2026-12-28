import type { Locator, Page } from '@playwright/test';

// Below 768px the header's links sit in a menu; from there up they are in the header itself.
export const openSiteNav = async (page: Page): Promise<Locator> => {
  const menuButton = page.getByRole('banner').getByRole('button', { name: 'Menu', exact: true });

  if (await menuButton.isVisible()) await menuButton.click();

  return page.getByRole('navigation', { name: 'Primary' });
};

export const followNavLink = async (page: Page, name: 'About' | 'Contact'): Promise<void> => {
  const nav = await openSiteNav(page);
  await nav.getByRole('link', { name }).click();
};
