import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { ProofStrip } from 'components/signature/proof-strip/ProofStrip';

const meta = {
  title: 'Components/Signature/ProofStrip',
  component: ProofStrip,
  args: {
    metrics: [
      { value: '150%', label: 'more platform scalability', context: 'sample' },
      { value: '−57%', label: 'page load time', context: 'sample' },
      { value: '90+', label: 'Core Web Vitals scores', context: 'sample' },
      { value: '+15%', label: 'online contract conversions' },
    ],
  },
} satisfies Meta<typeof ProofStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const items = within(canvas.getByRole('list', { name: 'Proof' })).getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    await expect(items[0]).toHaveTextContent('150%more platform scalability');
  },
};
