import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SiteArchitectureThumbnail } from 'components/signature/site-architecture-figure/SiteArchitectureThumbnail';

const meta = {
  title: 'Components/Signature/SiteArchitectureThumbnail',
  component: SiteArchitectureThumbnail,
  // The width it gets in a card on a 390px phone.
  decorators: [
    (Story) => (
      <div className="w-73">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SiteArchitectureThumbnail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    // The fallback font has other widths.
    await document.fonts.ready;
    const overflowing = [...canvasElement.querySelectorAll('g:has(rect)')]
      .filter((group) => {
        const box = group.querySelector('rect')!.getBoundingClientRect();
        const text = group.querySelector('text')!.getBoundingClientRect();

        return text.left < box.left + 2 || text.right > box.right - 2;
      })
      .map((group) => group.textContent);
    await expect(overflowing).toEqual([]);
  },
};
