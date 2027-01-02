import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { getSitemapPaths } from './sitemap';

// Fills with what the browser reports as blocked.
const collectViolations = (page: Page): readonly string[] => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/content.security.policy/i.test(message.text())) violations.push(message.text());
  });

  return violations;
};

// Nothing reaches PostHog.
test.beforeEach(({ page }) => page.route('**/ingest/**', (route) => route.fulfill({ json: {} })));

test('no page breaks its own security policy', async ({ page, request }) => {
  const violations = collectViolations(page);

  for (const path of [...(await getSitemapPaths(request)), '/system', '/no-such-page']) {
    // oxlint-disable-next-line no-await-in-loop -- one tab, one page after the other
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(violations).toEqual([]);
    });
  }
});

test('a script from another site is blocked', async ({ page }) => {
  const violations = collectViolations(page);
  await page.goto('/');
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.src = 'https://blocked.example/x.js';
    document.head.append(script);
  });

  await expect.poll(() => violations.join('\n')).toContain('https://blocked.example/x.js');
});
