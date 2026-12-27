import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { LogoStrip } from 'components/home/experience-section/LogoStrip';

const role = { from: '2020-05', role: 'Engineer', outcome: 'Shipped it.' };

const meta = {
  title: 'Components/Home/LogoStrip',
  component: LogoStrip,
  args: {
    entries: [
      { ...role, company: 'nvisionist', logo: 'nvisionist' },
      { ...role, company: 'Better Collective', logo: 'better-collective' },
      { ...role, company: 'Vodafone', logo: 'vodafone' },
      { ...role, company: 'Nelios', logo: 'nelios' },
    ],
  },
} satisfies Meta<typeof LogoStrip>;

export default meta;

// The narrowest cell: the widest logo has to shrink, not overflow.
export const Narrow: StoryObj<typeof meta> = {
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const logo = canvas.getByRole('img', { name: 'Better Collective' });
    const cell = logo.parentElement!;
    await expect(logo.getBoundingClientRect().width).toBeLessThan(cell.clientWidth);
  },
};
