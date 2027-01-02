import { expect, test } from '@playwright/test';
import { getAxeViolations } from './axe';
import { followNavLink } from './site-nav';

const PATH = '/work/agent-readable-portfolio';

test('a case study shows its text and figure inside the site chrome', async ({ page }) => {
  await page.goto(PATH);
  await expect(page).toHaveTitle('An agent-readable portfolio — Giannis Vasilopoulos');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `https://giannis-vasilopoulos.com${PATH}`,
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    /^This site, rebuilt for two readers/,
  );
  await expect(
    page.getByRole('heading', { level: 1, name: 'An agent-readable portfolio' }),
  ).toBeVisible();
  await expect(page.getByRole('img', { name: /^Architecture of this site/ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Results' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Hiring for this kind of work?' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
});

test('a case study carries CreativeWork JSON-LD by the person', async ({ page }) => {
  await page.goto(PATH);
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data: unknown = JSON.parse(json ?? '');

  expect(data).toMatchObject({
    '@type': 'CreativeWork',
    name: 'An agent-readable portfolio',
    url: `https://giannis-vasilopoulos.com${PATH}`,
    author: { '@type': 'Person', name: 'Giannis Vasilopoulos' },
  });
});

test('the breadcrumb opens Home at Selected work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PATH);
  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'work' })
    .click();
  await expect(page).toHaveURL(/\/#work$/);
  const heading = page.getByRole('heading', { level: 2, name: 'Selected work' });
  await expect(heading).toBeInViewport();
  // In the viewport isn't enough: the sticky header can cover it.
  const header = (await page.getByRole('banner').boundingBox())!;
  await expect
    .poll(async () => (await heading.boundingBox())!.y)
    .toBeGreaterThan(header.y + header.height);
});

// Motion stays on: with reduced motion Firefox never had the bug.
test('Back from a shorter page returns to the same place', async ({ page }) => {
  await page.goto(PATH, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo({ top: 5000, behavior: 'instant' }));
  const top = await page.evaluate(() => window.scrollY);
  await followNavLink(page, 'About');
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  const aboutEnd = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  expect(top).toBeGreaterThan(aboutEnd);

  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
  await expect
    .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - top))
    .toBeLessThan(2);
});

test('a footnote marker jumps to its note, and the note back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PATH);
  const marker = page.locator('a[data-footnote-ref]').first();
  const backLink = page.getByRole('link', { name: 'Back to reference 1', exact: true });

  await marker.click();
  await expect(backLink).toBeInViewport();
  await expect(marker).not.toBeInViewport();

  await backLink.click();
  await expect(marker).toBeInViewport();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`a case study has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(PATH);
    expect(await getAxeViolations(page)).toEqual([]);
  });
}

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
