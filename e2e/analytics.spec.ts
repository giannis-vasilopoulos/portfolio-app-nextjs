import { expect, test } from '@playwright/test';

// PostHog only initialises when the build has a key; CI sets a dummy one (ADR-0005).
test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY, 'NEXT_PUBLIC_POSTHOG_KEY is not set');

test.beforeEach(async ({ page }) => {
  await page.route('**/ingest/**', (route) => route.fulfill({ status: 200, body: '{}' }));
});

test('the pageview goes through the first-party /ingest proxy', async ({ page, baseURL }) => {
  const event = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().startsWith(`${baseURL}/ingest/`),
  );
  await page.goto('/');

  expect((await event).postData()).toBeTruthy();
});
