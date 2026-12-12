import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { MetricStat } from 'components/signature/metric-stat/MetricStat';

const meta = {
  title: 'Components/Signature/MetricStat',
  component: MetricStat,
  args: { value: '−57%', label: 'page load time', context: 'Next.js migration, sample' },
} satisfies Meta<typeof MetricStat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('−57%')).toBeVisible();
    await expect(canvas.getByText('Next.js migration, sample')).toBeVisible();
  },
};

export const WithoutContext: Story = {
  args: { context: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('Next.js migration, sample')).toBeNull();
  },
};
