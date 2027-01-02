import type { Page } from '@playwright/test';

// These read Chromium's performance entries; Firefox and WebKit report few or none of them.

// Google's limit for a good CLS.
export const MAX_LAYOUT_SHIFT = 0.1;

// Gzipped by `next start`: scripts fit a 3 s load on a mid-range phone (ADR-0002), total is the heaviest page + 5%. Say why in the PR to raise one.
export const MAX_SCRIPT_KB = 315;
export const MAX_PAGE_KB = 519;

// A mid-range phone on slow 4G, with nothing cached from the page before.
export const slowDown = async (page: Page): Promise<void> => {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
};

interface Entry {
  readonly startTime: number;
  readonly duration: number;
  // Layout shifts only.
  readonly value: number;
  // Clicks, taps and key presses only.
  readonly interactionId: number;
}

const readEntries = (page: Page, type: string): Promise<readonly Entry[]> =>
  page.evaluate(async (entryType) => {
    // Two frames, so what the last action painted is counted.
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    const observer = new PerformanceObserver(() => undefined);
    observer.observe({ type: entryType, buffered: true });

    return observer.takeRecords().map((entry) => ({
      startTime: entry.startTime,
      duration: entry.duration,
      value: 'value' in entry ? Number(entry.value) : 0,
      interactionId: 'interactionId' in entry ? Number(entry.interactionId) : 0,
    }));
  }, type);

// Total since load, right after a click too: Chrome's CLS leaves those out, visitors still see them.
export const getLayoutShift = async (page: Page): Promise<number> => {
  const shifts = await readEntries(page, 'layout-shift');

  return shifts.reduce((total, { value }) => total + value, 0);
};

// In ms.
export const getLcp = async (page: Page): Promise<number> => {
  const paints = await readEntries(page, 'largest-contentful-paint');

  // No paint must not pass a limit.
  return paints.at(-1)?.startTime ?? Infinity;
};

// Slowest click or key press since load, in ms; 0 when all took under 104 ms, which Chromium doesn't buffer.
export const getSlowestInteraction = async (page: Page): Promise<number> => {
  const events = await readEntries(page, 'event');
  const interactions = events.filter(({ interactionId }) => interactionId > 0);

  return Math.max(0, ...interactions.map(({ duration }) => duration));
};

interface LoadedFile {
  readonly path: string;
  readonly kb: number;
}

interface PageWeight {
  readonly scriptKb: number;
  readonly totalKb: number;
  readonly largestScripts: readonly LoadedFile[];
}

const getTotalKb = (files: readonly LoadedFile[]): number =>
  Math.round(files.reduce((total, { kb }) => total + kb, 0));

// Over the network since load, so the browser cache must be off.
export const getPageWeight = async (page: Page): Promise<PageWeight> => {
  const loaded = await page.evaluate(() =>
    [
      ...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource'),
    ].map((entry) => ({
      path: new URL(entry.name).pathname,
      kb: 'transferSize' in entry ? Number(entry.transferSize) / 1000 : 0,
    })),
  );
  const files = loaded.filter(({ path }) => !path.startsWith('/ingest/'));
  // By extension: a preloaded or imported script has another initiatorType.
  const scripts = files.filter(({ path }) => path.endsWith('.js')).toSorted((a, b) => b.kb - a.kb);

  return {
    scriptKb: getTotalKb(scripts),
    totalKb: getTotalKb(files),
    largestScripts: scripts.slice(0, 5),
  };
};

// Shown on the PR's checks page in CI.
export const reportTiming = (message: string): void => {
  console.warn(process.env.CI ? `::notice title=Web Vitals::${message}` : message);
};
