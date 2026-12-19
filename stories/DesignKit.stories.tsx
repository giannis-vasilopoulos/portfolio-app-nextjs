import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

const meta = {
  title: 'Design kit/Globals',
  // A decorator test, not a demo: out of the sidebar, still run by Vitest.
  tags: ['!dev'],
  render: () => (
    <svg
      viewBox="0 0 100 10"
      width={200}
      role="img"
      aria-label="A drawn line"
    >
      <path
        className="fig-draw"
        pathLength={1}
        d="M0 5 H100"
        stroke="currentColor"
      />
    </svg>
  ),
} satisfies Meta;

export default meta;

export const Globals: StoryObj<typeof meta> = {
  globals: { theme: 'dark', textSize: '200', textSpacing: 'on', motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const html = document.documentElement;
    await expect(html).toHaveClass('dark');
    await expect(html.style.fontSize).toBe('200%');
    await expect(html).toHaveAttribute('data-text-spacing');
    await expect(html).toHaveAttribute('data-motion', 'reduce');
    // Reduced motion shows figures drawn, not stuck at the undrawn start.
    const figure = canvasElement.querySelector('.fig-draw');
    await expect(figure && getComputedStyle(figure).strokeDashoffset).toBe('0px');
  },
};
