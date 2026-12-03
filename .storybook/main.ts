import type { StorybookConfig } from '@storybook/nextjs-vite';

const noindex = (head = '') => `${head}<meta name="robots" content="noindex" />`;

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableWhatsNewNotifications: true },
  managerHead: noindex,
  previewHead: noindex,
};

export default config;
