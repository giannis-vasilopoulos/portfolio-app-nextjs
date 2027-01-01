import { expect, test } from '@playwright/test';

// 320 is the WCAG 1.4.10 reflow width, 768 is where the `md` layouts start; the canvas has neither.
for (const width of [320, 768]) {
  for (const path of ['/', '/about', '/work/agent-readable-portfolio', '/nope']) {
    test(`${path} has no sideways scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
}
