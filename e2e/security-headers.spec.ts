import { expect, test } from '@playwright/test';
import { getSitemapPaths } from './sitemap';

// Spelled out, so loosening the policy fails here. `next dev` adds eval for React.
const POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.CI || process.env.LIVE_URL ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

test('every page sends the security headers', { tag: '@live' }, async ({ request }) => {
  for (const path of [...(await getSitemapPaths(request)), '/system', '/no-such-page']) {
    // oxlint-disable-next-line no-await-in-loop -- one page after the other, so a failure names its page
    await test.step(path, async () => {
      const headers = (await request.get(path)).headers();
      expect(headers['content-security-policy']).toBe(POLICY);
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    });
  }
});
