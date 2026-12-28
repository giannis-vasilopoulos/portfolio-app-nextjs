import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within } from 'storybook/test';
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
    const [first] = items;
    await expect(first).toHaveTextContent('150%more platform scalability');
    // On screen from the start: CSS measures it on first paint, the observer never hides it.
    await expect(first).not.toHaveAttribute('data-seen');
    const line = first.querySelector('.dim-line')!;
    await expect(getComputedStyle(line).animationName).toBe('gv-measure');
    // A quarter in, it is partly drawn: without an end keyframe the line pops in whole.
    const [measure] = line.getAnimations();
    measure.pause();
    measure.currentTime = Number(measure.effect!.getTiming().duration) / 4;
    await expect(getComputedStyle(line).clipPath).toMatch(
      /^inset\(0px \d{1,2}(\.\d+)?% 0px 0px\)$/,
    );
    measure.finish();
    // Axe would read a value mid-settle.
    await waitFor(() => expect(getComputedStyle(canvas.getByText('+15%')).opacity).toBe('1'));
  },
};

const getStat = (canvasElement: HTMLElement): HTMLElement =>
  canvasElement.querySelector<HTMLElement>('.gv-measure')!;

export const MeasuredOnFirstView: Story = {
  decorators: [
    (Story) => (
      <div className="pt-[150vh]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const stat = getStat(canvasElement);
    const value = canvas.getByText('150%');
    await waitFor(() => expect(stat).toHaveAttribute('data-seen', 'false'));
    await expect(getComputedStyle(value).opacity).toBe('0');
    stat.scrollIntoView({ block: 'center' });
    await waitFor(() => expect(stat).toHaveAttribute('data-seen', 'true'));
    await expect(getComputedStyle(stat.querySelector('.dim-line')!).animationName).toBe(
      'gv-measure',
    );
    await waitFor(() => expect(getComputedStyle(value).opacity).toBe('1'));
    // Once only: leaving the screen doesn't reset it.
    window.scrollTo(0, 0);
    await waitFor(() => expect(stat.getBoundingClientRect().top).toBeGreaterThan(innerHeight));
    await expect(stat).toHaveAttribute('data-seen', 'true');
  },
};

export const ReducedMotion: Story = {
  ...MeasuredOnFirstView,
  globals: { motion: 'reduce' },
  play: async ({ canvas, canvasElement }) => {
    const stat = getStat(canvasElement);
    await waitFor(() => expect(stat).toHaveAttribute('data-seen', 'false'));
    // Final state even before it is seen.
    await expect(getComputedStyle(canvas.getByText('150%')).opacity).toBe('1');
    await expect(getComputedStyle(stat.querySelector('.dim-line')!).clipPath).toBe('none');
  },
};
