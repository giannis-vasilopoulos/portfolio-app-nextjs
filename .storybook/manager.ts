import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// Follows the OS at load; the stories' own theme is the Theme global.
const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// The manager can't read CSS variables, so these are the hex values of the design tokens.
addons.setConfig({
  theme: create({
    base: dark ? 'dark' : 'light',
    brandTitle: 'Giannis Vasilopoulos — Design System',
    brandUrl: 'https://giannis-vasilopoulos.com',
    brandTarget: '_self',
    colorPrimary: dark ? '#75aef5' : '#346ecd', // brand-400 / brand-600
    colorSecondary: dark ? '#75aef5' : '#346ecd',
    appBg: dark ? '#181715' : '#f9f5ee', // neutral-950 / paper-100
    appContentBg: dark ? '#211f1d' : '#fefcf9', // neutral-900 / paper-50
    appBorderColor: dark ? '#3b3935' : '#d7d0c6', // neutral-750 / paper-300
    textColor: dark ? '#efebe2' : '#261d17', // neutral-100 / paper-900
    textMutedColor: dark ? '#b2ada6' : '#65584d', // neutral-300 / paper-600
    fontBase: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
    fontCode: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
  }),
});
