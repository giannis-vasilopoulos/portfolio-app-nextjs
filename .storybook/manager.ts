import { addons } from 'storybook/manager-api';
import './design-kit-panel';
import { theme } from './theme';

// Follows the OS, live: every setConfig call re-applies the theme. The stories' own theme
// is the Theme global.
const scheme = window.matchMedia('(prefers-color-scheme: dark)');
addons.setConfig({
  theme: theme(scheme.matches),
  // addon-a11y's vision simulator: the Design kit panel sets it instead.
  toolbar: { 'storybook/a11y/panel': { hidden: true } },
});
scheme.addEventListener('change', (event) => addons.setConfig({ theme: theme(event.matches) }));
