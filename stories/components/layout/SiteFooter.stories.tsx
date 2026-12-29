import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { SiteFooter } from 'components/layout/site-footer/SiteFooter';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { preloadAgentViewPage } from '../signature/preload-agent-view-page';

const meta = {
  title: 'Components/Layout/SiteFooter',
  component: SiteFooter,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
  args: {
    cv: { updated: '2026-12-07', size: '169 KB' },
    commitSha: '3d40bed9f1c2a7e4b5d6c8a9e0f1a2b3c4d5e6f7',
  },
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Footer' });
    await expect(canvas.getByRole('contentinfo')).toContainElement(nav);
    await expect(canvas.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    await expect(canvas.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    const source = canvas.getByRole('link', { name: 'Source on GitHub' });
    await expect(source).toHaveAttribute(
      'href',
      'https://github.com/giannis-vasilopoulos/portfolio-app-nextjs',
    );
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(canvas.getByRole('button', { name: 'Download CV (PDF)' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
    await expect(canvas.getByText('Updated December 2026')).toBeVisible();
    await expect(canvas.getByText(/no cookies, no storage/)).toBeVisible();
    await expect(canvas.getByRole('cell', { name: '4 · 3d40bed' })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'READ BY' })).toBeVisible();
  },
};

export const WithoutCommitSha: Story = {
  args: { commitSha: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: 'REV' })).toBeVisible();
    await expect(canvas.getByRole('cell', { name: '4' })).toBeVisible();
  },
};

export const OpensAgentView: Story = {
  beforeEach: preloadAgentViewPage,
  decorators: [
    (Story) => (
      <AgentViewProvider>
        <Story />
      </AgentViewProvider>
    ),
  ],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Agent View' }));
    // Already there, so the entry goes away.
    await waitFor(() => expect(canvas.queryByRole('button', { name: 'Agent View' })).toBeNull());
  },
};
