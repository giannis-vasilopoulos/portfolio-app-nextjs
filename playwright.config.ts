import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
// Set by live.yml to test the live site; without it, Playwright starts its own server.
const liveUrl = process.env.LIVE_URL;
// `next start` and `next dev` read PORT too, so one variable moves both sides.
const baseURL = liveUrl ?? `http://localhost:${process.env.PORT ?? 3000}`;
// API specs stay on Chromium: the engine makes no difference there (ADR-0007).
const pageSpecs =
  /(home|about|work|agent-view|view-menu|site-menu|cv|not-found|system|content-security-policy)\.spec\.ts/;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'firefox', testMatch: pageSpecs, use: devices['Desktop Firefox'] },
    { name: 'webkit', testMatch: pageSpecs, use: devices['Desktop Safari'] },
    { name: 'iphone', testMatch: pageSpecs, use: devices['iPhone 17'] },
    { name: 'pixel', testMatch: pageSpecs, use: devices['Pixel 9'] },
  ],
  webServer: liveUrl
    ? undefined
    : {
        // CI builds first, then serves the production build.
        command: isCI ? 'pnpm start' : 'pnpm dev',
        url: baseURL,
        reuseExistingServer: !isCI,
      },
});
