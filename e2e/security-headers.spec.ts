import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { getSitemapPaths } from './sitemap';

// Spelled out, so loosening the policy fails here. `next dev` adds eval for React.
const POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.CI ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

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

test('every page sends the security headers and breaks none of its own rules', async ({
  page,
  request,
}) => {
  const violations = collectViolations(page);

  for (const path of [...(await getSitemapPaths(request)), '/system', '/no-such-page']) {
    // oxlint-disable-next-line no-await-in-loop -- one tab, one page after the other
    await test.step(path, async () => {
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      const headers = response?.headers() ?? {};
      expect(headers['content-security-policy']).toBe(POLICY);
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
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
