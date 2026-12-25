import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export const getAxeViolations = async (
  page: Page,
): Promise<Awaited<ReturnType<AxeBuilder['analyze']>>['violations']> => {
  // Ends entry and scroll-linked animations: axe reads half-faded text as low contrast.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return violations;
};
