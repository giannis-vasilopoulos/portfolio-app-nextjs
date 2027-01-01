import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SiteArchitectureFigure } from 'components/signature/site-architecture-figure/SiteArchitectureFigure';
import {
  NODES,
  PARTS,
} from 'components/signature/site-architecture-figure/site-architecture-figure.constants';

const meta = {
  title: 'Components/Signature/SiteArchitectureFigure',
  component: SiteArchitectureFigure,
} satisfies Meta<typeof SiteArchitectureFigure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const drawing = canvas.getByRole('img', { name: /Architecture of this site/ });
    const description = drawing.getAttribute('aria-label');

    // Someone who can't see the drawing gets every letter and every address in it.
    const addresses = PARTS.map(({ name }) => name).filter((name) => name.startsWith('/'));
    const mentions = [...NODES.map(({ letter }) => `(${letter})`), ...addresses];
    await expect(mentions.filter((mention) => !description?.includes(mention))).toEqual([]);

    // The fallback font has other widths.
    await document.fonts.ready;
    // A name wider than its box runs over the border.
    const overflowing = [...drawing.querySelectorAll('g:has(rect)')].flatMap((group) => {
      const right = group.querySelector('rect')?.getBoundingClientRect().right ?? 0;

      return [...group.querySelectorAll('text')]
        .filter((text) => text.getBoundingClientRect().right > right - 4)
        .map((text) => text.textContent);
    });
    await expect(overflowing).toEqual([]);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole('region', { name: /scrolls sideways/ });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    // Shrinking the drawing to fit would make its text unreadable.
    const drawing = canvas.getByRole<SVGSVGElement & HTMLElement>('img');
    await expect(drawing.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      drawing.viewBox.baseVal.width,
    );
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
};
