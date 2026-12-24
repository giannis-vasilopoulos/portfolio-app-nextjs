import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { ProofSection } from 'components/home/proof-section/ProofSection';

const meta = {
  title: 'Components/Home/ProofSection',
  component: ProofSection,
  parameters: { layout: 'fullscreen' },
  args: {
    metrics: [
      { value: '150%', label: 'more platform scalability', context: 'sample' },
      { value: '−57%', label: 'page load time', context: 'sample' },
      { value: '90+', label: 'Core Web Vitals scores', context: 'sample' },
      { value: '+15%', label: 'online contract conversions' },
    ],
  },
} satisfies Meta<typeof ProofSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Proof' })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    // Axe would read a value mid-settle.
    await waitFor(() => expect(getComputedStyle(canvas.getByText('+15%')).opacity).toBe('1'));
  },
};

export const Empty: Story = {
  args: { metrics: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('section')).toBeNull();
  },
};
