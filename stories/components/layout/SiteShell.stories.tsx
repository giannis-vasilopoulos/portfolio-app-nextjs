import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { SiteShell } from 'components/layout/site-shell/SiteShell';
import { StatusPage } from 'components/layout/status-page/StatusPage';

const meta = {
  title: 'Components/Layout/SiteShell',
  component: SiteShell,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
  },
  args: { children: <h1>A page</h1> },
} satisfies Meta<typeof SiteShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.getByRole('main')).toContainElement(canvas.getByRole('heading'));
    await expect(canvas.getByRole('contentinfo')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Agent View' })).toBeVisible();
  },
};

export const WithStatusPage: Story = {
  args: {
    children: (
      <StatusPage
        caption="Fig. 404"
        title="Not here"
        text="Start from Home."
      >
        <SiteLink href="/">Home</SiteLink>
      </StatusPage>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Agent View' })).toBeNull();
    await expect(canvas.queryByRole('radiogroup', { name: 'View as' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: /^View as/ })).toBeNull();
  },
};
