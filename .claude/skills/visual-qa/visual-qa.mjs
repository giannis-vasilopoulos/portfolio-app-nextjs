// Visual QA: renders a design-canvas artboard and a Storybook story or page, screenshots both and diffs computed styles.
// Usage: node .claude/skills/visual-qa/visual-qa.mjs <spec.json> <outDir> [storybookUrl] [globals, e.g. motion:reduce]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const CANVAS_DIR = 'docs/design/canvas';
const [specPath, outDir, storybookUrl = 'http://localhost:6006', extraGlobals] =
  process.argv.slice(2);
const spec = JSON.parse(await readFile(specPath, 'utf8'));
const themes = spec.themes ?? ['light', 'dark'];
// The canvas never sets these, so its "normal" carries no intent.
const UNSET_IN_CANVAS = new Set(['line-height', 'row-gap', 'column-gap']);

const renderArtboard = async (file, theme) => {
  const html = await readFile(join(CANVAS_DIR, file), 'utf8');
  const palette = JSON.parse(html.match(/const P = (\{.*?\});\n/s)[1])[theme];
  return html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/\{\{c\.(\w+)\}\}/g, (_, key) => palette[key])
    .replace('</head>', '<style>x-dc{display:block}helmet{display:none}</style></head>');
};

// Runs in the page: computed styles of the first match, colours normalised through a canvas.
const readStyles = (element) => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgba = (value) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = 'rgba(0,0,0,0)';
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    return `rgba(${context.getImageData(0, 0, 1, 1).data.join(',')})`;
  };
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  const sides = ['top', 'right', 'bottom', 'left'];
  const styles = {
    width: `${box.width}px`,
    height: `${box.height}px`,
    'font-family': style.fontFamily.split(',')[0].replaceAll(/["']/g, '').trim(),
    'font-size': style.fontSize,
    'font-weight': style.fontWeight,
    'font-style': style.fontStyle,
    'letter-spacing': style.letterSpacing,
    'line-height': style.lineHeight,
    color: toRgba(style.color),
    'background-color': toRgba(style.backgroundColor),
    'row-gap': style.rowGap,
    'column-gap': style.columnGap,
    'text-decoration-line': style.textDecorationLine,
  };
  sides.forEach((side) => {
    styles[`padding-${side}`] = style.getPropertyValue(`padding-${side}`);
    const width = style.getPropertyValue(`border-${side}-width`);
    styles[`border-${side}-width`] = width;
    if (width !== '0px')
      styles[`border-${side}-color`] = toRgba(style.getPropertyValue(`border-${side}-color`));
  });
  if (style.textDecorationLine !== 'none') {
    styles['text-underline-offset'] = style.textUnderlineOffset;
    styles['text-decoration-thickness'] = style.textDecorationThickness;
    styles['text-decoration-color'] = toRgba(style.textDecorationColor);
  }
  return styles;
};

const isClose = (design, impl) => {
  const numbers = [design, impl].map((value) => value?.match(/-?[\d.]+/g)?.map(Number));
  if (!numbers[0] || !numbers[1] || numbers[0].length !== numbers[1].length) return design === impl;
  const tolerance = design.startsWith('rgba') ? 3 : 0.5;
  return numbers[0].every((number, index) => Math.abs(number - numbers[1][index]) <= tolerance);
};

const collect = async (page, selectors, shotPath) => {
  await page.evaluate(() => document.fonts.ready);
  await page.locator(selectors[0]).first().screenshot({ path: shotPath });
  return Promise.all(
    selectors.map(async (selector) => {
      const locator = page.locator(selector).first();
      return (await locator.count()) ? locator.evaluate(readStyles) : null;
    }),
  );
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const report = [`# Visual QA: ${spec.name}${extraGlobals ? ` (${extraGlobals})` : ''}`, ''];

const compare = async (view, theme) => {
  const label = `${view.width}-${theme}`;
  const context = await browser.newContext({
    viewport: { width: view.width, height: 900 },
    colorScheme: theme,
    // A page has no Design kit globals: map motion:reduce to the browser setting.
    ...(view.path && extraGlobals === 'motion:reduce' && { reducedMotion: 'reduce' }),
  });
  const page = await context.newPage();
  await page.setContent(await renderArtboard(view.artboard, theme), { waitUntil: 'networkidle' });
  const design = await collect(
    page,
    view.pairs.map((pair) => pair.design),
    join(outDir, `${label}-design.png`),
  );
  await page.goto(
    view.path
      ? `${storybookUrl}${view.path}`
      : `${storybookUrl}/iframe.html?id=${view.story}&viewMode=story&globals=theme:${theme}${extraGlobals ? `;${extraGlobals}` : ''}`,
    { waitUntil: 'networkidle' },
  );
  const impl = await collect(
    page,
    view.pairs.map((pair) => pair.impl),
    join(outDir, `${label}-impl.png`),
  );
  await context.close();

  const rows = view.pairs.flatMap((pair, index) => {
    if (!design[index] || !impl[index])
      return [
        `| ${pair.name} | (not found) | ${design[index] ? 'ok' : 'missing'} | ${impl[index] ? 'ok' : 'missing'} |`,
      ];
    return Object.keys(design[index])
      .filter(
        (property) => !(UNSET_IN_CANVAS.has(property) && design[index][property] === 'normal'),
      )
      .filter((property) => !isClose(design[index][property], impl[index][property]))
      .map(
        (property) =>
          `| ${pair.name} | ${property} | ${design[index][property]} | ${impl[index][property] ?? '—'} |`,
      );
  });
  const table = rows.length
    ? ['| Element | Property | Design | Impl |', '| --- | --- | --- | --- |', ...rows].join('\n')
    : 'No differences.';
  return `## ${label} (${view.artboard} vs ${view.path ?? view.story})\n\n${table}\n`;
};

const sections = await Promise.all(
  spec.views.flatMap((view) => themes.map((theme) => compare(view, theme))),
);
report.push(...sections);

await browser.close();
await writeFile(join(outDir, 'report.md'), report.join('\n'));
console.log(report.join('\n'));
