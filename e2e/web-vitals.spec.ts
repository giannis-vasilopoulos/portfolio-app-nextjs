import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { MAX_LAYOUT_SHIFT, getLayoutShift, getLcp, reportTiming, slowDown } from './vitals';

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

// Reads the sitemap, so a page added to it is covered without a change here.
for (const width of [390, 1440]) {
  test(`no page shifts at ${width}px`, async ({ page, request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(
      ([, url = '']) => new URL(url).pathname,
    );
    expect(paths).toContain('/');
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
