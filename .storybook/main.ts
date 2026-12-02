import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  // Stories mirror the component tree in the root stories/ folder (ADR-0007).
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // Pinned to 10.6 on purpose (11.0 shipped 2026-12-01); hide the upgrade popup.
  core: { disableWhatsNewNotifications: true },
};

export default config;
