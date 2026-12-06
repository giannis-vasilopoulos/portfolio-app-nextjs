import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { useSyncExternalStore, type JSX, type PropsWithChildren } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import type { Globals } from 'storybook/internal/types';
import { addons } from 'storybook/preview-api';
import type { ViewportMap } from 'storybook/viewport';
import './design-kit.css';
import { theme } from './theme';

// Screen sizes from the design canvas (390 / 1440) plus tablet and the WCAG 1.4.10 reflow
// width. The Design kit panel lists them; the built-in viewport tool adds a custom size.
const viewports: ViewportMap = {
  smallest: { name: 'Smallest 320', styles: { width: '320px', height: '568px' }, type: 'mobile' },
  phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
  tablet: { name: 'Tablet 820', styles: { width: '820px', height: '1180px' }, type: 'tablet' },
  desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
};

// Option lists for the Design kit panel (design-kit-panel.tsx). No `toolbar`: the panel sets
// these globals, so they stay out of the toolbar.
interface MenuItem {
  value: string;
  title: string;
}
const menu = (name: string, items: MenuItem[]): { name: string; items: MenuItem[] } => ({
  name,
  items,
});

const globalTypes: Preview['globalTypes'] = {
  theme: menu('Theme', [
    { value: 'os', title: 'Follow OS' },
    { value: 'light', title: 'Light' },
    { value: 'dark', title: 'Dark' },
  ]),
  textSize: menu('Text size', [
    { value: '100', title: 'Text 100%' },
    { value: '125', title: 'Text 125%' },
    { value: '150', title: 'Text 150%' },
    { value: '200', title: 'Text 200%' },
  ]),
  textSpacing: menu('Text spacing', [
    { value: 'off', title: 'Default spacing' },
    { value: 'on', title: 'WCAG 1.4.12 spacing' },
  ]),
  motion: menu('Motion', [
    { value: 'os', title: 'Follow OS' },
    { value: 'reduce', title: 'Reduced motion' },
  ]),
  frame: menu('Frame', [
    { value: 'off', title: 'No frame' },
    { value: 'on', title: 'Device frame' },
    { value: 'keyboard', title: 'Frame + keyboard' },
  ]),
  // addon-a11y's own global (its vision simulator filters); '' clears it.
  vision: menu('Vision', [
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

// Theme, text and motion live on <html>, like the app: the tokens read `html.light|dark`,
// rem sizes follow the root font size, and design-kit.css keys off the data attributes.
const applyGlobals = (globals: Globals): void => {
  const html = document.documentElement;
  html.classList.toggle('light', globals.theme === 'light');
  html.classList.toggle('dark', globals.theme === 'dark');
  html.style.fontSize = globals.textSize === '100' ? '' : `${globals.textSize}%`;
  html.toggleAttribute('data-text-spacing', globals.textSpacing === 'on');
  html.toggleAttribute('data-reduce-motion', globals.motion === 'reduce');
};

const withDocumentGlobals: Decorator = (Story, { globals }) => {
  applyGlobals(globals);
  return <Story />;
};

// Docs pages have no story: decorators don't run there, and a global change doesn't re-render
// them. The preview announces the globals on every docs selection and change, so docs follow
// that. `ready()` waits for the real channel; stories don't need it (the decorator covers them).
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
    theme={theme(useSyncExternalStore(subscribe, isDark))}
  />
);

// A phone's status bar and home indicator, or an on-screen keyboard, take space from the
// viewport; the story scrolls in what is left, as on a device. Not in docs: a fixed frame per
// embedded story would cover the page.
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
