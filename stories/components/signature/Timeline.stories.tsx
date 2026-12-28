import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { Timeline } from 'components/signature/timeline/Timeline';

const meta = {
  title: 'Components/Signature/Timeline',
  component: Timeline,
  args: {
    entries: [
      {
        from: '2026-08',
        role: 'Lead Frontend Engineer',
        company: 'Acme',
        outcome: 'Frontend architecture, design system, agentic workflow.',
      },
      {
        from: '2023-11',
        to: '2026-07',
        role: 'Lead Frontend Engineer',
        company: 'Initech',
        outcome: 'Led the Next.js App Router migration.',
      },
      {
        from: '2022-01',
        to: '2022-09',
        role: 'Senior Frontend Engineer',
        company: 'Initech',
        outcome: 'Cut page load times.',
        isLineDashed: true,
      },
      {
        from: '2016-07',
        to: '2018-10',
        role: 'Web Developer',
        company: 'Globex',
        outcome: 'First production sites.',
      },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const items = within(canvas.getByRole('list', { name: 'Experience' })).getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    const [current, previous, dashed, oldest] = items;
    await expect(current).toHaveTextContent('2026–now');
    await expect(current).toHaveTextContent('Lead Frontend Engineer · Acme · now');
    await expect(previous).toHaveTextContent('2023–2026');
    await expect(previous).not.toHaveTextContent('· now');
    await expect(previous.querySelector('time')).toHaveAttribute('datetime', '2023-11');
    await expect(dashed).toHaveTextContent(/^2022Senior/);
    // M3's mechanism: the rail draws on its own view timeline.
    await expect(getComputedStyle(current.querySelector('.gv-spine')!).animationName).toBe(
      'gv-spine',
    );
    // Dashed only where the entry asks for it.
    await expect(getComputedStyle(previous.querySelector('.gv-spine')!).borderLeftStyle).toBe(
      'solid',
    );
    await expect(getComputedStyle(dashed.querySelector('.gv-spine')!).borderLeftStyle).toBe(
      'dashed',
    );
    // The last rail runs under the last dot, so no gap shows between them.
    const lastRail = dashed.querySelector<HTMLElement>('.gv-spine')!;
    const railEnd =
      lastRail.parentElement!.getBoundingClientRect().top +
      lastRail.offsetTop +
      lastRail.offsetHeight;
    const lastDot = oldest.querySelector('.rounded-full')!;
    await expect(railEnd).toBeGreaterThan(lastDot.getBoundingClientRect().top);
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
};
