import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { MissingRouteFigure } from 'components/layout/missing-route-figure/MissingRouteFigure';

const meta = {
  title: 'Components/Layout/MissingRouteFigure',
  component: MissingRouteFigure,
} satisfies Meta<typeof MissingRouteFigure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /connection stops short/ })).toBeVisible();
    await expect(canvas.getByText(/the edge that ends early/)).toBeVisible();
    // The canvas draws the leader line through this label.
    const label = canvas.getByText(/edge ends here/).getBoundingClientRect();
    const leader = canvas.getByRole('img').querySelector('.stroke-line-muted');
    await expect(label.right).toBeLessThan(leader?.getBoundingClientRect().left ?? 0);
  },
};
