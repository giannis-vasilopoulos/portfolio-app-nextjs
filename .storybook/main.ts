import type { StorybookConfig } from '@storybook/nextjs-vite';
import remarkGfm from 'remark-gfm';

const addNoindexMeta = (head = ''): string => `${head}<meta name="robots" content="noindex" />`;

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: [
    // MDX has no tables without GFM (Storybook docs: "Markdown tables aren't rendering").
    {
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  core: { disableWhatsNewNotifications: true },
  managerHead: addNoindexMeta,
  previewHead: addNoindexMeta,
  storySorts: [
    { order: ['Welcome', 'Design kit', 'Journeys', ['Overview'], 'Components', 'Pages'] },
  ],
};

export default config;
