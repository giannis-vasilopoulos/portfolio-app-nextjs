import type { Decorator, Preview } from '@storybook/nextjs-vite';
import type { ViewportMap } from 'storybook/viewport';
import './design-kit.css';

// Screen sizes from the design canvas (390 / 1440) plus tablet and the WCAG 1.4.10 reflow
// width. Orientation and a custom size come with the built-in viewport tool; the colour
// vision simulator comes with addon-a11y (the `vision` global).
const viewports: ViewportMap = {
  smallest: { name: 'Smallest · 320', styles: { width: '320px', height: '568px' }, type: 'mobile' },
  phone: { name: 'Phone · 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
  tablet: { name: 'Tablet · 820', styles: { width: '820px', height: '1180px' }, type: 'tablet' },
  desktop: {
    name: 'Desktop · 1440',
    styles: { width: '1440px', height: '900px' },
    type: 'desktop',
  },
};

// Generic so `icon` stays a literal: the toolbar only takes known icon names.
const menu = <Icon extends string>(
  title: string,
  icon: Icon,
  items: { value: string; title: string }[],
) => ({
  toolbar: { title, icon, items, dynamicTitle: true },
});

const globalTypes: Preview['globalTypes'] = {
  theme: menu('Theme', 'contrast', [
    { value: 'os', title: 'Follow OS' },
    { value: 'light', title: 'Light' },
    { value: 'dark', title: 'Dark' },
  ]),
  textSize: menu('Text size', 'zoom', [
    { value: '100', title: 'Text 100%' },
    { value: '125', title: 'Text 125%' },
    { value: '150', title: 'Text 150%' },
    { value: '200', title: 'Text 200%' },
  ]),
  textSpacing: menu('Text spacing', 'paragraph', [
    { value: 'off', title: 'Default spacing' },
    { value: 'on', title: 'WCAG 1.4.12 spacing' },
  ]),
  motion: menu('Motion', 'play', [
    { value: 'os', title: 'Follow OS' },
    { value: 'reduce', title: 'Reduced motion' },
  ]),
  frame: menu('Frame', 'mobile', [
    { value: 'off', title: 'No frame' },
    { value: 'on', title: 'Device frame' },
    { value: 'keyboard', title: 'Frame + keyboard' },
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
const withDocumentGlobals: Decorator = (Story, { globals }) => {
  const html = document.documentElement;
  html.classList.toggle('light', globals.theme === 'light');
  html.classList.toggle('dark', globals.theme === 'dark');
  html.style.fontSize = globals.textSize === '100' ? '' : `${globals.textSize}%`;
  html.toggleAttribute('data-text-spacing', globals.textSpacing === 'on');
  html.toggleAttribute('data-reduce-motion', globals.motion === 'reduce');
  return <Story />;
};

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
      <div className="sb-frame-screen">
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
};
