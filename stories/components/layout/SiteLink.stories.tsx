import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SiteLink } from 'components/layout/site-link/SiteLink';

const meta = {
  title: 'Components/Layout/SiteLink',
  component: SiteLink,
  parameters: { nextjs: { appDirectory: true } },
  args: { href: '/about', children: 'About' },
} satisfies Meta<typeof SiteLink>;

export default meta;
// Leaving Agent View and the repeated #contact click need Next's real router: e2e covers them.
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  },
};
