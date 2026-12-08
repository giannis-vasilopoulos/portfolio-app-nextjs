import { expect, test } from '@playwright/test';

// PostHog only initialises when the build has a key; CI sets a dummy one (ADR-0005).
test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY, 'NEXT_PUBLIC_POSTHOG_KEY is not set');

const THIRD_PARTY_TRACKERS = /googletagmanager\.com|google-analytics\.com|cookiebot\.com/;

// No banner is only allowed while nothing stores anything (ADR-0005).
test('the pageview goes through /ingest and nothing is stored', async ({
  page,
  context,
  baseURL,
}) => {
  await page.route('**/ingest/**', (route) => route.fulfill({ status: 200, body: '{}' }));
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));
  const event = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().startsWith(`${baseURL}/ingest/`),
  );
  await page.goto('/');

  expect((await event).postData()).toBeTruthy();
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(urls.filter((url) => THIRD_PARTY_TRACKERS.test(url))).toEqual([]);
});
