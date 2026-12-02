import type { StorybookConfig } from '@storybook/nextjs-vite';

// Keep storybook.giannis-vasilopoulos.com out of search results. A meta tag, not an
// X-Robots-Tag header: headers need a root vercel.json, which the site's project would read too.
const noindex = (head = '') => `${head}<meta name="robots" content="noindex" />`;

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  // Stories mirror the component tree in the root stories/ folder (ADR-0007).
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // Pinned to 10.6 on purpose (11.0 shipped 2026-12-01); hide the upgrade popup.
  core: { disableWhatsNewNotifications: true },
  managerHead: noindex,
  previewHead: noindex,
};

export default config;
