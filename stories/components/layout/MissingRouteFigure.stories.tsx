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
    // The canvas starts both names 24 units in, which leaves the short one off centre.
    const [you, link] = ['You', 'This link'].map((name) => {
      const { left, width } = canvas.getByText(name).getBoundingClientRect();

      return left + width / 2;
    });
    const drawing = canvas.getByRole('img').getBoundingClientRect();
    const getCenter = (x: number): number => drawing.left + (x / 420) * drawing.width;
    await expect(you).toBeCloseTo(getCenter(75), 0);
    await expect(link).toBeCloseTo(getCenter(235), 0);
  },
};
