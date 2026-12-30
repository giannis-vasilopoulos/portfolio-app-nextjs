import { expect, test } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';
import {
  MAX_LAYOUT_SHIFT,
  MAX_PAGE_KB,
  MAX_SCRIPT_KB,
  getLayoutShift,
  getLcp,
  getPageWeight,
  reportTiming,
  slowDown,
} from './vitals';

const scrollToEnd = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    for (let top = 0; top < document.documentElement.scrollHeight; top += 600) {
      window.scrollTo({ top, behavior: 'instant' });
      // oxlint-disable-next-line no-await-in-loop -- each step waits for the page to react
      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    }
  });

// A page added to the sitemap is covered without a change here.
const getSitemapPaths = async (request: APIRequestContext): Promise<readonly string[]> => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(
    ([, url = '']) => new URL(url).pathname,
  );
  expect(paths).toContain('/');

  return paths;
};

for (const width of [390, 1440]) {
  test(`no page shifts at ${width}px`, async ({ page, request }) => {
    const paths = await getSitemapPaths(request);
    test.setTimeout(paths.length * 20_000);
    const timings: string[] = [];
    await page.setViewportSize({ width, height: 900 });
    await slowDown(page);

    for (const path of paths) {
      // oxlint-disable-next-line no-await-in-loop -- one tab, one page after the other
      await test.step(path, async () => {
        await page.goto(path, { waitUntil: 'networkidle' });
        timings.push(`${path} ${Math.round(await getLcp(page))}ms`);
        await scrollToEnd(page);
        expect
          .soft(await getLayoutShift(page), `layout shift on ${path}`)
          .toBeLessThan(MAX_LAYOUT_SHIFT);
      });
    }

    // Report only, until the CI runners' normal range is known.
    reportTiming(`LCP at ${width}px, limit 2500ms: ${timings.join(', ')}`);
  });
}

test('no page is too heavy on a phone', async ({ page, request }) => {
  test.skip(!process.env.CI, 'next dev serves uncompressed code');
  const paths = await getSitemapPaths(request);
  test.setTimeout(paths.length * 20_000);
  const weights: string[] = [];
  await page.setViewportSize({ width: 390, height: 844 });
  // Routing also turns the browser cache off, so each page counts as a first visit.
  await page.route('**/ingest/**', (route) => route.fulfill({ status: 200, body: '{}' }));

  for (const path of paths) {
    // oxlint-disable-next-line no-await-in-loop -- one tab, one page after the other
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: 'networkidle' });
      const { scriptKb, totalKb, largestScripts } = await getPageWeight(page);
      weights.push(`${path} ${scriptKb} KB JavaScript, ${totalKb} KB in total`);
      const largest = largestScripts.map((file) => `${Math.round(file.kb)} KB ${file.path}`);
      const advice = `Too much JavaScript on ${path}: see C13 in .claude/rules/conventions.md. Largest:`;
      expect.soft(scriptKb, [advice, ...largest].join('\n')).toBeLessThanOrEqual(MAX_SCRIPT_KB);
      expect.soft(totalKb, `${path} is too heavy, in KB`).toBeLessThanOrEqual(MAX_PAGE_KB);
    });
  }

  reportTiming(`Weight at 390px: ${weights.join('; ')}`);
});
