import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { useSyncExternalStore, type JSX, type PropsWithChildren } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import type { Globals } from 'storybook/internal/types';
import { addons } from 'storybook/preview-api';
import type { ViewportMap } from 'storybook/viewport';
import './design-kit.css';
import { buildTheme } from './theme';

// Canvas widths (390 / 1440), tablet, and the WCAG 1.4.10 reflow width (320).
const viewports: ViewportMap = {
  smallest: { name: 'Smallest 320', styles: { width: '320px', height: '568px' }, type: 'mobile' },
  phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
  tablet: { name: 'Tablet 820', styles: { width: '820px', height: '1180px' }, type: 'tablet' },
  desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
};

// No `toolbar`: design-kit-panel.tsx sets these, so they stay out of the toolbar.
interface MenuItem {
  value: string;
  title: string;
}
const buildMenu = (name: string, items: MenuItem[]): { name: string; items: MenuItem[] } => ({
  name,
  items,
});

const globalTypes: Preview['globalTypes'] = {
  theme: buildMenu('Theme', [
    { value: 'os', title: 'Follow OS' },
    { value: 'light', title: 'Light' },
    { value: 'dark', title: 'Dark' },
  ]),
  textSize: buildMenu('Text size', [
    { value: '100', title: 'Text 100%' },
    { value: '125', title: 'Text 125%' },
    { value: '150', title: 'Text 150%' },
    { value: '200', title: 'Text 200%' },
  ]),
  textSpacing: buildMenu('Text spacing', [
    { value: 'off', title: 'Default spacing' },
    { value: 'on', title: 'WCAG 1.4.12 spacing' },
  ]),
  motion: buildMenu('Motion', [
    { value: 'os', title: 'Follow OS' },
    { value: 'reduce', title: 'Reduced motion' },
  ]),
  frame: buildMenu('Frame', [
    { value: 'off', title: 'No frame' },
    { value: 'on', title: 'Device frame' },
    { value: 'keyboard', title: 'Frame + keyboard' },
  ]),
  // addon-a11y's own global (its vision simulator filters); '' clears it.
  vision: buildMenu('Vision', [
    { value: '', title: 'Normal' },
    { value: 'blurred', title: 'Blurred vision' },
    { value: 'grayscale', title: 'Grayscale' },
    { value: 'achromatopsia', title: 'Achromatopsia' },
    { value: 'deuteranopia', title: 'Deuteranopia' },
    { value: 'deuteranomaly', title: 'Deuteranomaly' },
    { value: 'protanopia', title: 'Protanopia' },
    { value: 'protanomaly', title: 'Protanomaly' },
    { value: 'tritanopia', title: 'Tritanopia' },
    { value: 'tritanomaly', title: 'Tritanomaly' },
  ]),
};

const initialGlobals: Preview['initialGlobals'] = {
  theme: 'os',
  textSize: '100',
  textSpacing: 'off',
  motion: 'os',
  frame: 'off',
};

// On <html> like the app: tokens read `html.light|dark`, rem follows the root font size.
const applyGlobals = (globals: Globals): void => {
  const html = document.documentElement;
  html.classList.toggle('light', globals.theme === 'light');
  html.classList.toggle('dark', globals.theme === 'dark');
  html.style.fontSize = globals.textSize === '100' ? '' : `${globals.textSize}%`;
  html.toggleAttribute('data-text-spacing', globals.textSpacing === 'on');
  // The site's own motion switch (design-system.css), so Storybook tests the real rules.
  if (globals.motion === 'reduce') html.dataset.motion = 'reduce';
  else delete html.dataset.motion;
};

const withDocumentGlobals: Decorator = (Story, { globals }) => {
  applyGlobals(globals);
  return <Story />;
};

// Docs pages run no decorators, so they follow GLOBALS_UPDATED instead.
let docsGlobals: Globals = initialGlobals;
const listeners = new Set<() => void>();
void addons.ready().then((channel) =>
  channel.on(GLOBALS_UPDATED, ({ globals }: { globals: Globals }) => {
    docsGlobals = globals;
    applyGlobals(globals);
    listeners.forEach((listener) => listener());
  }),
);

const osDark = window.matchMedia('(prefers-color-scheme: dark)');
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  osDark.addEventListener('change', listener);
  return () => {
    listeners.delete(listener);
    osDark.removeEventListener('change', listener);
  };
};
const isDark = (): boolean =>
  docsGlobals.theme === 'dark' || (docsGlobals.theme === 'os' && osDark.matches);

// The docs blocks (colour palettes, code, tables) take Storybook's theme, not the tokens.
const DocsWithGlobals = (props: PropsWithChildren<DocsContainerProps>): JSX.Element => (
  <DocsContainer
    {...props}
    theme={buildTheme(useSyncExternalStore(subscribe, isDark))}
  />
);

// Device chrome shrinks the viewport, as on a phone; off in docs, where a fixed frame covers the page.
const withFrame: Decorator = (Story, { globals, viewMode }) =>
  globals.frame === 'off' || viewMode === 'docs' ? (
    <Story />
  ) : (
    <div className="sb-frame">
      <div
        className="sb-frame-status"
        aria-hidden="true"
      >
        9:41
      </div>
      <div
        className="sb-frame-screen"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it scrolls: axe scrollable-region-focusable. No landmark role: the page's <main> must stay top-level.
        tabIndex={0}
      >
        <Story />
      </div>
      <div
        className={globals.frame === 'keyboard' ? 'sb-frame-keyboard' : 'sb-frame-home'}
        aria-hidden="true"
      />
    </div>
  );

export const designKit = {
  globalTypes,
  initialGlobals,
  decorators: [withFrame, withDocumentGlobals],
  viewport: { options: viewports },
  docs: { container: DocsWithGlobals },
};
