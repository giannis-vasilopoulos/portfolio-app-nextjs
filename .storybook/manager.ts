import { addons } from 'storybook/manager-api';
import './design-kit-panel';
import { buildTheme } from './theme';

// Manager UI follows the OS live; the stories' theme is the Theme global.
const scheme = window.matchMedia('(prefers-color-scheme: dark)');
addons.setConfig({
  theme: buildTheme(scheme.matches),
  // addon-a11y's vision simulator: the Design kit panel sets it instead.
  toolbar: { 'storybook/a11y/panel': { hidden: true } },
});
scheme.addEventListener('change', (event) =>
  addons.setConfig({ theme: buildTheme(event.matches) }),
);
