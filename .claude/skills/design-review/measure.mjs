// Design review: runs live canvas artboards with the canvas's own runtime, offline, and measures them.
// Usage: node .claude/skills/design-review/measure.mjs <artifactDir> <outDir> <artboard…> [--find "<text>"] [--click "<text>"] [--reduce]
/* oxlint-disable unicorn/consistent-function-scoping -- functions passed to the page can't use outside helpers */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    find: { type: 'string', multiple: true, default: [] },
    click: { type: 'string', multiple: true, default: [] },
    reduce: { type: 'boolean', default: false },
  },
});
const [artifactDir, outDir, ...artboards] = positionals;
if (!artboards.length) throw new Error('Pass <artifactDir> <outDir> and at least one artboard.');

const root = resolve(artifactDir);
const suffix = options.reduce ? '-reduce' : '';
const ORIGIN = 'http://canvas.local';
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const { boards } = JSON.parse(await readFile(join(root, 'project/canvas.json'), 'utf8'));

// Artboards are untrusted pages: they only reach the downloaded files and Google Fonts.
const serve = (problems) => async (route) => {
  const url = new URL(route.request().url());
  if (FONT_HOSTS.has(url.host)) return route.continue();
  if (url.origin !== ORIGIN) {
    problems.push(`blocked request: ${url.href}`);
    return route.abort();
  }
  const file = url.pathname.endsWith('/support.js')
    ? join(root, 'artifact-type/dc-runtime.js')
    : resolve(root, `.${decodeURIComponent(url.pathname)}`);
  try {
    if (!file.startsWith(root + sep)) throw new Error('outside the artifact');
    const contentType = TYPES[extname(file)] ?? 'application/octet-stream';
    return await route.fulfill({ body: await readFile(file), contentType });
  } catch {
    problems.push(`not downloaded: ${url.pathname}`);
    return route.fulfill({ status: 404 });
  }
};

// Runs before the artboard. Start events catch animations that end early, snapshots the ones still waiting.
const recordMotion = () => {
  const skipped = new Set(['offset', 'computedOffset', 'easing', 'composite']);
  const log = new Map();
  window.recordAnimations = (animations) => {
    animations.forEach((animation) => {
      const { delay, iterations, easing, ...timing } = animation.effect.getTiming();
      const duration = Math.round(timing.duration);
      const frames = animation.effect.getKeyframes();
      const keys = new Set(frames.flatMap(Object.keys)).difference(skipped);
      const entry = {
        name: animation.animationName ?? `transition ${animation.transitionProperty ?? ''}`.trim(),
        properties: [...keys].join(', '),
        duration,
        easing: animation.animationName ? frames[0]?.easing : easing,
        scrollLinked: animation.timeline !== document.timeline,
        endless: iterations === Infinity,
      };
      const key = JSON.stringify(entry);
      const seen = log.get(key) ?? { ...entry, endsAt: 0, elements: new Set() };
      seen.elements.add(animation.effect.target);
      if (!entry.endless && !entry.scrollLinked)
        seen.endsAt = Math.max(seen.endsAt, Math.round(delay + timing.duration * iterations));
      log.set(key, seen);
    });
  };
  window.getMotion = () =>
    [...log.values()].map((entry) => Object.assign(entry, { elements: entry.elements.size }));
  ['animationstart', 'transitionrun'].forEach((type) =>
    document.addEventListener(
      type,
      ({ target }) => window.recordAnimations(target.getAnimations({ subtree: true })),
      true,
    ),
  );
};

// Runs in the page: waits for what plays by itself, at most 5s (the GV limit).
const settleMotion = async () => {
  const animations = document.getAnimations();
  window.recordAnimations(animations);
  const finite = animations.filter(
    ({ effect, timeline }) =>
      timeline === document.timeline && effect.getTiming().iterations !== Infinity,
  );
  await Promise.race([
    Promise.allSettled(finite.map(({ finished }) => finished)),
    new Promise((done) => {
      setTimeout(done, 5000);
    }),
  ]);
};

// Runs in the page.
const measure = (finds) => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgba = (value) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const blend = (top, under) => {
    const alpha = top[3] / 255;
    return [0, 1, 2].map((i) => top[i] * alpha + under[i] * (1 - alpha));
  };
  const luminance = (color) => {
    const [r, g, b] = color.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const getBackground = (element) => {
    if (!element) return [255, 255, 255];
    const color = toRgba(getComputedStyle(element).backgroundColor);
    return color[3] === 255
      ? color.slice(0, 3)
      : blend(color, getBackground(element.parentElement));
  };
  const getOpacity = (element) =>
    element ? Number(getComputedStyle(element).opacity) * getOpacity(element.parentElement) : 1;
  const getContrast = (element) => {
    const background = getBackground(element);
    const [r, g, b, alpha] = toRgba(getComputedStyle(element).color);
    const ink = luminance(blend([r, g, b, alpha * getOpacity(element)], background));
    const [dark, light] = [ink, luminance(background)].toSorted((a, c) => a - c);
    return (light + 0.05) / (dark + 0.05);
  };
  const getOwnText = (element) =>
    [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.data)
      .join(' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  const getLabel = (element) =>
    (element.getAttribute('aria-label') ?? element.textContent)
      .replaceAll(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
  const describe = (element) => {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return {
      text: getLabel(element),
      tag: element.tagName.toLowerCase(),
      box: `x ${Math.round(box.x)}, y ${Math.round(box.y + scrollY)}, ${Math.round(box.width)} × ${Math.round(box.height)}`,
      font: `${style.fontSize}/${style.lineHeight} ${style.fontWeight} ${style.fontFamily.split(',')[0]}`,
      color: style.color,
      contrast: Number(getContrast(element).toFixed(2)),
      layout: `${style.display}, writing ${style.writingMode}, align ${style.textAlign}, padding ${style.padding}`,
    };
  };

  const visible = [...document.body.querySelectorAll('*')].filter(
    (element) =>
      !element.closest('svg, script, style') &&
      element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      element.getBoundingClientRect().width > 1,
  );
  const texts = visible.filter(getOwnText);
  const frameWidth = document.documentElement.clientWidth;
  const isLarge = ({ fontSize, fontWeight }) =>
    parseFloat(fontSize) >= 24 || (parseFloat(fontSize) >= 18.66 && Number(fontWeight) >= 700);
  const targets = visible.filter((element) =>
    element.matches('a[href], button, input, select, textarea, summary'),
  );
  const getSide = (element) => {
    const { width, height } = element.getBoundingClientRect();
    return Math.min(width, height);
  };

  return {
    checked: { texts: texts.length, targets: targets.length },
    findings: {
      'contrast under WCAG AA': texts
        .filter((element) => getContrast(element) < (isLarge(getComputedStyle(element)) ? 3 : 4.5))
        .map(describe),
      'text under 12px': texts
        .filter((element) => parseFloat(getComputedStyle(element).fontSize) < 12)
        .map(describe),
      'target under 24px (WCAG 2.5.8; inline links are exempt)': targets
        .filter((element) => getSide(element) < 24)
        .map(describe),
      'target under 44px (GV rule)': targets
        .filter((element) => getSide(element) >= 24 && getSide(element) < 43.5)
        .map(describe),
      'past the frame': visible
        .filter((element) => element.getBoundingClientRect().right > frameWidth + 1)
        .map(describe),
      'text cut off': texts
        .filter((element) => {
          const { overflowX, overflowY } = getComputedStyle(element);
          const isCut = (overflow, content, room) =>
            /hidden|clip/.test(overflow) && content > room + 1;
          return (
            isCut(overflowX, element.scrollWidth, element.clientWidth) ||
            isCut(overflowY, element.scrollHeight, element.clientHeight)
          );
        })
        .map(describe),
    },
    found: finds.map((text) => ({
      text,
      // Innermost matches only: every ancestor contains the text too.
      matches: visible
        .filter(
          (element) =>
            element.textContent.includes(text) &&
            ![...element.children].some((child) => child.textContent.includes(text)),
        )
        .map((element) =>
          Object.assign(describe(element), {
            parent: element.parentElement && describe(element.parentElement).box,
          }),
        ),
    })),
    motion: window.getMotion(),
  };
};

// GV motion budget B2: the only properties an animation may change.
const ALLOWED_MOTION = new Set(['transform', 'opacity', 'clipPath', 'strokeDashoffset']);
const getMotionFlags = ({ name, properties, endless }) => {
  // The browser's own view-transition group: it always lists width and height.
  if (name.startsWith('-ua-')) return [];
  const banned = properties.split(', ').filter((property) => !ALLOWED_MOTION.has(property));
  return [banned.length && `**B2: ${banned.join(', ')}**`, endless && '**B4: endless**'].filter(
    Boolean,
  );
};

const toLine = ({ text, tag, box, font, contrast }) =>
  `- "${text}" <${tag}> · ${box} · ${font} · contrast ${contrast}`;

const review = async (browser, artboard) => {
  const board = boards[artboard];
  if (!board) throw new Error(`${artboard} is not in canvas.json`);
  const problems = [];
  const context = await browser.newContext({
    serviceWorkers: 'block',
    viewport: { width: board.w, height: Math.min(board.h, 900) },
    reducedMotion: options.reduce ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
  await context.addInitScript(recordMotion);
  await context.route('**/*', serve(problems));
  await page.goto(`${ORIGIN}/project/${artboard}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(settleMotion);
  for (const text of options.click) {
    // oxlint-disable-next-line no-await-in-loop -- clicks run in order
    await page.locator('a, button, summary, [role=tab]').filter({ hasText: text }).first().click();
    // oxlint-disable-next-line no-await-in-loop -- the next click needs the settled page
    await page.evaluate(settleMotion);
  }

  const shot = join(outDir, `${artboard.replaceAll(/\W+/g, '-')}${suffix}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  const result = await page.evaluate(measure, options.find);
  await context.close();

  const sections = Object.entries(result.findings)
    .filter(([, items]) => items.length)
    .map(([name, items]) => `### ${name}: ${items.length}\n\n${items.map(toLine).join('\n')}\n`);
  return [
    `## ${board.title ?? artboard}`,
    `\`${artboard}\` · frame ${board.w} × ${board.h} · ${result.checked.texts} texts and ${result.checked.targets} targets checked · ${shot}\n`,
    ...(problems.length
      ? [`### Problems\n\n${[...new Set(problems)].map((line) => `- ${line}`).join('\n')}\n`]
      : []),
    ...result.found.map(
      ({ text, matches }) =>
        `### Find "${text}": ${matches.length}\n\n${matches.map((match) => `${toLine(match)} · ${match.color} · ${match.layout} · parent ${match.parent}`).join('\n')}\n`,
    ),
    ...(sections.length ? sections : ['No findings.\n']),
    `### Motion: ${result.motion.length || 'none ran'}\n`,
    ...result.motion.map(
      (entry) =>
        `- ${entry.name} · ${entry.properties} · ${entry.scrollLinked ? 'scroll-linked' : `${entry.duration}ms, last ends at ${entry.endless ? 'never' : entry.endsAt}`} · ${entry.easing} · ${[`${entry.elements} elements`, ...getMotionFlags(entry)].join(' · ')}`,
    ),
  ].join('\n');
};

await mkdir(outDir, { recursive: true });
// Pop-ups, sockets and WebRTC skip the route above, so no other host resolves at all.
const browser = await chromium.launch({
  args: [
    `--host-resolver-rules=MAP * ~NOTFOUND, ${[...FONT_HOSTS].map((host) => `EXCLUDE ${host}`).join(', ')}`,
  ],
});
try {
  const reports = await Promise.all(artboards.map((artboard) => review(browser, artboard)));
  const report = `# Design review\n\n${reports.join('\n\n')}\n`;
  await writeFile(join(outDir, `report${suffix}.md`), report);
  console.log(report);
} finally {
  await browser.close();
}
