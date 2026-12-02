import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// The manager can't read CSS variables, so these are the hex values of the design tokens.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Giannis Vasilopoulos — Design System',
    brandUrl: 'https://giannis-vasilopoulos.com',
    brandTarget: '_self',
    colorPrimary: '#346ecd', // brand-600
    colorSecondary: '#346ecd',
    appBg: '#f9f5ee', // paper-100
    appContentBg: '#fefcf9', // paper-50
    appBorderColor: '#d7d0c6', // paper-300
    textColor: '#261d17', // paper-900
    textMutedColor: '#65584d', // paper-600
    fontBase: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
    fontCode: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
  }),
});
