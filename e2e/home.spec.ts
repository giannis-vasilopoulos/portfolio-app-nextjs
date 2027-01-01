import { expect, test } from '@playwright/test';
import { getAxeViolations } from './axe';
import { followNavLink, openSiteNav } from './site-nav';

// Other pages are prefetched when a link to them scrolls into view.
const getHomeRequests = (urls: readonly string[]): readonly string[] =>
  urls.filter((url) => url.includes('_rsc=') && new URL(url).pathname === '/');

test('home renders the App Router sections inside the site chrome', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Giannis Vasilopoulos');
  await expect(page.getByRole('heading', { level: 1, name: 'Giannis Vasilopoulos' })).toBeVisible();
  await expect(page.getByRole('figure')).toContainText(
    'tools/list → get_profile · get_experience · get_cv · list_case_studies',
  );
  await expect(page.getByRole('region', { name: 'Proof' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Selected work' })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'This site talks to agents.' }),
  ).toBeVisible();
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

test('a project card opens its case study, and Back returns to Home', async ({ page }) => {
  const card = page.getByRole('article').filter({ hasText: 'An agent-readable portfolio' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // Near the edge, not on the title: the link covers the whole card.
  await card.click({ position: { x: 16, y: 16 } });
  await expect(page).toHaveURL(/\/work\/agent-readable-portfolio$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'An agent-readable portfolio' }),
  ).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(card).toBeVisible();
});

test('Contact scrolls again when the URL already ends in #contact', async ({ page }) => {
  const contact = page.getByRole('heading', { level: 2, name: /build something precise/ });
  // Instant scrolls: a smooth one still running carries over into the next page.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await followNavLink(page, 'Contact');
  await expect(page).toHaveURL(/#contact$/);
  await expect(contact).toBeInViewport();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(contact).not.toBeInViewport();
  const historyLength = await page.evaluate(() => window.history.length);
  await followNavLink(page, 'Contact');
  await expect(contact).toBeInViewport();
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength);

  // If the second click reached Next, it would keep the hash and open the next page scrolled down.
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('Back from About returns to Home after Get in touch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Get in touch' }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('#contact')).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/#contact$/);
  // Not toBeInViewport: Firefox restores the scroll before the taller page is back.
  await expect(
    page.getByRole('heading', { level: 2, name: /build something precise/ }),
  ).toBeVisible();
});

test('Contact keeps the query string and still scrolls', async ({ page }) => {
  const contact = page.getByRole('heading', { level: 2, name: /build something precise/ });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?utm=x');
  await followNavLink(page, 'Contact');
  await expect(page).toHaveURL(/\/\?utm=x#contact$/);
  await expect(contact).toBeInViewport();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(contact).not.toBeInViewport();
  await followNavLink(page, 'Contact');
  await expect(contact).toBeInViewport();

  // A hash Next never scrolled to would leave the next page scrolled down.
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('the logo on Home scrolls to the top without a request', async ({ page }) => {
  const requested: string[] = [];
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
  const historyLength = await page.evaluate(() => window.history.length);
  page.on('request', (request) => requested.push(request.url()));
  // Motion stays on: Safari can drop a smooth scroll.
  await page.getByRole('banner').getByRole('link', { name: /home/ }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength);
  expect(getHomeRequests(requested)).toEqual([]);
});

test('Contact on Home scrolls without a request', async ({ page }) => {
  const requested: string[] = [];
  await page.goto('/', { waitUntil: 'networkidle' });
  const nav = await openSiteNav(page);
  page.on('request', (request) => requested.push(request.url()));
  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(
    page.getByRole('heading', { level: 2, name: /build something precise/ }),
  ).toBeInViewport();
  expect(getHomeRequests(requested)).toEqual([]);
});

test('the logo on /#contact drops the hash, and Back returns to it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  await expect(
    page.getByRole('heading', { level: 2, name: /build something precise/ }),
  ).toBeInViewport();
  await page.getByRole('banner').getByRole('link', { name: /home/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/#contact$/);
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('home prefetches About, but not itself', async ({ page }) => {
  test.skip(!process.env.CI, 'next dev never prefetches');
  const prefetched: string[] = [];
  page.on('request', (request) => {
    const { pathname, searchParams } = new URL(request.url());

    if (searchParams.has('_rsc')) prefetched.push(pathname);
  });
  await page.goto('/');
  await page
    .getByRole('link', { name: 'Full history and stack on About' })
    .scrollIntoViewIfNeeded();
  await expect.poll(() => prefetched).toContain('/about');
  expect(prefetched).not.toContain('/');
});

test('the agents section and the footer open Agent View', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1, name: 'Home — Agent View' });
  const back = page.getByRole('button', { name: 'Back to Human view' });
  await page.goto('/');
  await page
    .getByRole('region', { name: 'This site talks to agents.' })
    .getByRole('radio', { name: 'Agent' })
    .click();
  // Their own control is hidden or far below, so focus moves to the panel.
  await expect(heading).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await back.click();
  await expect(heading).toBeHidden();

  const footerEntry = page.getByRole('contentinfo').getByRole('button', { name: 'Agent View' });
  await footerEntry.click();
  await expect(heading).toBeFocused();
  await expect(footerEntry).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await back.click();
  await expect(footerEntry).toBeInViewport();
});

test('the source link sits in the header from 768px, and in the menu and footer on phones', async ({
  page,
}) => {
  const headerLink = page.getByRole('banner').getByRole('link', { name: 'Source on GitHub' });
  const footerLink = page.getByRole('contentinfo').getByRole('link', { name: 'Source on GitHub' });
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  await expect(headerLink).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(headerLink).toBeHidden();
  await expect(footerLink).toBeVisible();
  await openSiteNav(page);
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Source on GitHub' }),
  ).toBeVisible();
});

test('the dashed timeline line is painted down to the last dot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const line = page
    .getByRole('list', { name: 'Experience' })
    .getByRole('listitem')
    .nth(-2)
    .locator('.gv-spine');
  await line.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  const { x, y, width, height } = (await line.boundingBox())!;
  // The lower half: iPhone WebKit painted only the first dash of a 1.5px dashed border.
  const clip = { x: x - 2, y: y + height / 2, width: width + 4, height: height / 4 };
  const painted = await page.screenshot({ clip });
  await line.evaluate((element) => element.style.setProperty('visibility', 'hidden'));
  // Polled: the first screenshot can come before the repaint.
  await expect.poll(async () => painted.equals(await page.screenshot({ clip }))).toBe(false);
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
    expect(await getAxeViolations(page)).toEqual([]);
  });
}
