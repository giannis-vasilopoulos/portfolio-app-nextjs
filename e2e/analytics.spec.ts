import { gunzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import type { Page, Request } from '@playwright/test';
import { z } from 'zod';
import { followNavLink } from './site-nav';

// PostHog only initialises when the build has a key; CI sets a dummy one (ADR-0005).
test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY, 'NEXT_PUBLIC_POSTHOG_KEY is not set');

const THIRD_PARTY_TRACKERS = /googletagmanager\.com|google-analytics\.com|cookiebot\.com/;
const WEB_VITALS_SCRIPT = 'web-vitals-with-attribution.js';
// What the project's settings answer, so the SDK acts as it does live.
const PROJECT_CONFIG = { autocapture_opt_out: false, hasFeatureFlags: false };

const payloadSchema = z.object({
  batch: z.array(
    z.object({ event: z.string(), properties: z.object({ $pathname: z.string().optional() }) }),
  ),
});

const parseEvents = (request: Request): readonly string[] => {
  const body = request.postDataBuffer();

  if (!body || !new URL(request.url()).pathname.startsWith('/ingest/e/')) return [];

  // Some events are sent gzipped, others as plain JSON.
  const isGzipped = body[0] === 0x1f;
  const { batch } = payloadSchema.parse(JSON.parse(String(isGzipped ? gunzipSync(body) : body)));

  return batch.map(({ event, properties }) => `${event} ${properties.$pathname}`);
};

// Nothing reaches PostHog. Returns a list that fills with "<event> <page>" as events go out.
const recordEvents = async (page: Page): Promise<readonly string[]> => {
  const events: string[] = [];
  // PostHog drops events from browsers that look automated.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
  });
  await page.route('**/ingest/**', (route) => {
    const url = route.request().url();
    events.push(...parseEvents(route.request()));

    return url.endsWith(WEB_VITALS_SCRIPT)
      ? route.fulfill({ path: `node_modules/posthog-js/dist/${WEB_VITALS_SCRIPT}` })
      : route.fulfill({ json: PROJECT_CONFIG });
  });

  return events;
};

// No banner is only allowed while nothing stores anything (ADR-0005).
test('the pageview goes through /ingest and nothing is stored', async ({ page, context }) => {
  const events = await recordEvents(page);
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  await page.goto('/');

  await expect.poll(() => events).toContain('$pageview /');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(urls.filter((url) => THIRD_PARTY_TRACKERS.test(url))).toEqual([]);
});

test('a click, the page it opens and web vitals are captured', async ({ page }) => {
  const events = await recordEvents(page);
  await page.goto('/');
  await expect.poll(() => events).toContain('$pageview /');
  await followNavLink(page, 'About');

  // Web vitals wait 5 seconds before they go out.
  await expect
    .poll(() => events, { timeout: 15_000 })
    .toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^\$autocapture /),
        '$pageview /about',
        expect.stringMatching(/^\$web_vitals /),
      ]),
    );
});
