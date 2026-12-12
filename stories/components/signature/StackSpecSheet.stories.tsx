import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { StackSpecSheet } from 'components/signature/stack-spec-sheet/StackSpecSheet';

const meta = {
  title: 'Components/Signature/StackSpecSheet',
  component: StackSpecSheet,
  args: {
    rows: [
      { group: 'Languages', items: ['TypeScript', 'JavaScript'], depth: 'daily since 2016' },
      { group: 'Frameworks', items: ['React', 'Next.js'], depth: 'React since 2019' },
      { group: 'Accessibility', items: ['WCAG 2.2 AA', 'screen readers'] },
    ],
  },
} satisfies Meta<typeof StackSpecSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'SHEET · STACK' });
    await expect(table).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'Languages' })).toBeVisible();
    await expect(canvas.getByRole('cell', { name: 'TypeScript · JavaScript' })).toBeVisible();
    await expect(canvas.getByText('SHEET · STACK', { selector: 'p' })).not.toBeVisible();
  },
};

export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="max-w-[20rem]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('table')).toBeNull();
    await expect(canvas.getByText('SHEET · STACK', { selector: 'p' })).toBeVisible();
    await expect(canvas.getAllByRole('term')).toHaveLength(3);
    const depths = canvas.getAllByRole('definition').map((dd) => dd.textContent);
    await expect(depths).toContain('daily since 2016');
  },
};
