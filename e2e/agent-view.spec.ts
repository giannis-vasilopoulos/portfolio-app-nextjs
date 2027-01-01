import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { getAxeViolations } from './axe';
import {
  MAX_LAYOUT_SHIFT,
  getLayoutShift,
  getSlowestInteraction,
  reportTiming,
  slowDown,
} from './vitals';

// The header toggle starts at `md`; home.spec covers the entry points phones have.
test.skip(({ isMobile }) => isMobile);

const getAgentHeading = (page: Page): Locator =>
  page.getByRole('heading', { level: 1, name: 'Agent View' });

// Home has a second toggle, in its agents section.
const getHeaderRadio = (page: Page, name: 'Human' | 'Agent'): Locator =>
  page.getByRole('banner').getByRole('radio', { name });

const openAgentView = async (page: Page): Promise<void> => {
  await getHeaderRadio(page, 'Agent').click();
  await expect(getAgentHeading(page)).toBeVisible();
};

test('the toggle swaps the page for what agents read, and back', async ({ page }) => {
  await page.goto('/about');
  await openAgentView(page);
  await expect(getHeaderRadio(page, 'Agent')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeHidden();
  await expect(page.getByRole('tabpanel', { name: 'Markdown' })).toContainText(
    '# Giannis Vasilopoulos',
  );

  await page.getByRole('tab', { name: 'JSON-LD' }).click();
  await expect(page.getByRole('tabpanel', { name: 'JSON-LD' })).toContainText('ProfilePage');

  await page.getByRole('tab', { name: 'MCP tools' }).click();
  await page.getByRole('button', { name: 'Call get_cv' }).click();
  await expect(page.getByText('tools/call get_cv', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Back to Human view' }).click();
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
  await expect(getHeaderRadio(page, 'Human')).toBeChecked();
  await expect(page.locator('#main')).toBeFocused();
});

test('a case study shows its own text and data in Agent View', async ({ page }) => {
  await page.goto('/work/agent-readable-portfolio');
  await openAgentView(page);
  await expect(page.getByRole('tabpanel', { name: 'Markdown' })).toContainText(
    '# An agent-readable portfolio',
  );

  await page.getByRole('tab', { name: 'JSON-LD' }).click();
  await expect(page.getByRole('tabpanel', { name: 'JSON-LD' })).toContainText('CreativeWork');
});

test('the footer stays out of view while the markdown loads', async ({ page }) => {
  await page.goto('/about');
  const gate = Promise.withResolvers<void>();
  await page.route('**/about', async (route) => {
    await gate.promise;
    await route.continue();
  });
  await openAgentView(page);
  const panel = page.getByRole('tabpanel', { name: 'Markdown' });
  await expect(panel).toContainText('Loading…');
  await expect(page.getByRole('contentinfo')).not.toBeInViewport();

  gate.resolve();
  await expect(panel).toContainText('# Giannis Vasilopoulos');
  await expect(page.getByRole('contentinfo')).not.toBeInViewport();
});

test('opening Agent View does not shift the page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium reports these timings');
  await page.goto('/', { waitUntil: 'networkidle' });
  // After the load: on a slowed `next dev` the click comes before hydration and is lost.
  await slowDown(page);
  await openAgentView(page);
  await expect(page.getByRole('tabpanel', { name: 'Markdown' })).toContainText(
    '# Giannis Vasilopoulos',
  );
  expect(await getLayoutShift(page)).toBeLessThan(MAX_LAYOUT_SHIFT);

  await page.getByRole('tab', { name: 'MCP tools' }).click();
  await expect(page.getByRole('button', { name: 'Call get_cv' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Human view' }).click();
  await expect(getAgentHeading(page)).toBeHidden();
  // Report only, until the CI runners' normal range is known.
  const slowest = await getSlowestInteraction(page);
  reportTiming(`Agent View, slowest interaction, limit 200ms: ${slowest || 'under 104'}ms`);
});

test('the MCP tools do not push the wire log down on a phone', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium reports layout shifts');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const gate = Promise.withResolvers<void>();
  await page.route('**/api/mcp', async (route) => {
    await gate.promise;
    await route.continue();
  });
  await page.getByRole('contentinfo').getByRole('button', { name: 'Agent View' }).click();
  await page.getByRole('tab', { name: 'MCP tools' }).click();
  const panel = page.getByRole('tabpanel', { name: 'MCP tools' });
  await expect(panel).toContainText('Loading…');
  // The tab's own swap of content is not what this test is about.
  const shiftBefore = await getLayoutShift(page);

  gate.resolve();
  await expect(panel.getByRole('region', { name: 'Wire log' })).toContainText('4 tools');
  // The jump measured 0.10 to 0.13, too close to MAX_LAYOUT_SHIFT; without it, 0.
  expect((await getLayoutShift(page)) - shiftBefore).toBeLessThan(0.05);
});

test('the human page keeps its scroll position', async ({ page }) => {
  await page.goto('/about');
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await openAgentView(page);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await getHeaderRadio(page, 'Human').click();
  await expect(getAgentHeading(page)).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
});

test('the stats on Home do not replay after a visit to Agent View', async ({ page }) => {
  const isMeasured = (): Promise<boolean> =>
    page.evaluate(() => {
      const lines = document
        .getAnimations()
        .filter((item) => item instanceof CSSAnimation && item.animationName === 'gv-measure');
      return lines.length > 0 && lines.every((item) => item.playState === 'finished');
    });
  await page.goto('/');
  await page.getByText('site performance ranking').scrollIntoViewIfNeeded();
  await expect.poll(isMeasured).toBe(true);
  await page.evaluate(() => {
    document.body.dataset.replays = '0';
    document.addEventListener('animationstart', ({ animationName }) => {
      if (animationName !== 'gv-measure') return;
      document.body.dataset.replays = String(Number(document.body.dataset.replays) + 1);
    });
  });
  await openAgentView(page);
  await getHeaderRadio(page, 'Human').click();
  await expect(page.getByText('site performance ranking')).toBeInViewport();
  await expect.poll(isMeasured).toBe(true);
  await expect(page.locator('body')).toHaveAttribute('data-replays', '0');
});

test('header links leave Agent View, a hash on the same page included', async ({ page }) => {
  const contact = page.getByRole('heading', { level: 2, name: /build something precise/ });
  const contactLink = page.getByRole('navigation', { name: 'Primary' }).getByText('Contact');
  await page.goto('/');

  await openAgentView(page);
  await contactLink.click();
  await expect(contact).toBeInViewport();

  // The URL is already /#contact, and the saved scroll position is the top of the page.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(contact).not.toBeInViewport();
  await openAgentView(page);
  await contactLink.click();
  await expect(contact).toBeInViewport();

  // From partway down, so the old position is restored before the scroll.
  await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }));
  await openAgentView(page);
  await contactLink.click();
  await expect(contact).toBeInViewport();

  // The saved scroll position is now the contact section.
  await openAgentView(page);
  await page.getByRole('banner').getByRole('link', { name: /home/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Giannis Vasilopoulos' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await openAgentView(page);
  await page.getByRole('contentinfo').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
});

test('the panel code loads on first use', async ({ page }) => {
  const bodies: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') bodies.push(response.text());
  });
  const hasPanelCode = async (): Promise<boolean> =>
    (await Promise.all(bodies)).some((body) => body.includes('Back to Human view'));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await hasPanelCode()).toBe(false);

  await openAgentView(page);
  await expect.poll(hasPanelCode).toBe(true);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Agent View has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await openAgentView(page);
    expect(await getAxeViolations(page)).toEqual([]);
  });
}

test('the switch wipes the new sheet in from the left', async ({ page }) => {
  await page.goto('/');
  // Reads the clip half-way through the animation, when a sheet that pops in is already whole.
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const transition = start(options);
      void (async () => {
        await transition.ready;
        const sweep = document
          .getAnimations()
          .find((item) => item instanceof CSSAnimation && item.animationName === 'gv-plot');

        if (!sweep) return;

        sweep.pause();
        sweep.currentTime = 160;
        const sheet = '::view-transition-new(gv-sheet)';
        document.body.dataset.clip = getComputedStyle(document.documentElement, sheet).clipPath;
        sweep.play();
      })();
      return transition;
    };
  });
  await openAgentView(page);
  await expect(page.locator('body')).toHaveAttribute('data-clip', /^inset\(0px [\d.]+% 0px 0px\)$/);
  await expect(page.locator('body')).not.toHaveAttribute('data-clip', /100%/);
});

test('a failed download keeps the page, and the next try works', async ({ page, context }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  const failed = page.waitForEvent('requestfailed');
  await getHeaderRadio(page, 'Agent').click();
  await failed;
  await expect(getHeaderRadio(page, 'Human')).toBeChecked();
  await expect(page.getByRole('heading', { name: 'Giannis Vasilopoulos' })).toBeVisible();

  await context.setOffline(false);
  await openAgentView(page);
});

test('a link followed while the panel loads wins over the switch', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const gate = Promise.withResolvers<void>();
  await page.route('**/_next/static/chunks/**', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const requested = page.waitForRequest('**/_next/static/chunks/**');
  await getHeaderRadio(page, 'Agent').click();
  const chunk = await requested;
  await page.getByRole('navigation', { name: 'Primary' }).getByText('Contact').click();
  await expect(page).toHaveURL(/#contact$/);

  gate.resolve();
  await (await chunk.response())?.finished();
  // Long enough for a pending switch to show.
  await page.waitForTimeout(300);
  await expect(getAgentHeading(page)).toBeHidden();
  await expect(getHeaderRadio(page, 'Human')).toBeChecked();
});
