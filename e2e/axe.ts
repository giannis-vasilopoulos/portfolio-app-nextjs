import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export const getAxeViolations = async (
  page: Page,
  include?: string,
): Promise<Awaited<ReturnType<AxeBuilder['analyze']>>['violations']> => {
  // Ends entry and scroll-linked animations: axe reads half-faded text as low contrast.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const builder = new AxeBuilder({ page }).withTags([
    'wcag2a',
    'wcag2aa',
    'wcag21a',
    'wcag21aa',
    'wcag22aa',
  ]);

  if (include) builder.include(include);

  const { violations } = await builder.analyze();
  return violations;
};
