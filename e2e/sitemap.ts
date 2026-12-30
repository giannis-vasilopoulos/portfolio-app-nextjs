import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

// A page added to the sitemap is covered without a change in the specs.
export const getSitemapPaths = async (request: APIRequestContext): Promise<readonly string[]> => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(
    ([, url = '']) => new URL(url).pathname,
  );
  expect(paths).toContain('/');

  return paths;
};
