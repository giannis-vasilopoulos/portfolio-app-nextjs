import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { MissingRouteFigure } from 'components/layout/missing-route-figure/MissingRouteFigure';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { StatusPage } from 'components/layout/status-page/StatusPage';

const meta = {
  title: 'Components/Layout/StatusPage',
  component: StatusPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
  args: {
    caption: 'Fig. 404 — route not on the drawing',
    title: 'This page isn’t on the drawing.',
    text: 'The link may be old.',
    children: <SiteLink href="/">Home</SiteLink>,
  },
} satisfies Meta<typeof StatusPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const region = canvas.getByRole('region', { name: args.title });
    await expect(region).toContainElement(canvas.getByRole('heading', { level: 1 }));
    await expect(region).toContainElement(canvas.getByRole('link', { name: 'Home' }));
    await expect(canvas.queryByRole('figure')).toBeNull();
  },
};

export const WithFigure: Story = {
  args: { figure: <MissingRouteFigure /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toBeVisible();
  },
};
