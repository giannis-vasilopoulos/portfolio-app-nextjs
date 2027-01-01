import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SiteArchitectureThumbnail } from 'components/signature/site-architecture-figure/SiteArchitectureThumbnail';

const meta = {
  title: 'Components/Signature/SiteArchitectureThumbnail',
  component: SiteArchitectureThumbnail,
} satisfies Meta<typeof SiteArchitectureThumbnail>;

export default meta;
type Story = StoryObj<typeof meta>;

const getOverflowingLabels = async (canvasElement: HTMLElement): Promise<readonly string[]> => {
  // The fallback font has other widths.
  await document.fonts.ready;

  return [...canvasElement.querySelectorAll('g:has(rect)')].flatMap((group) => {
    const box = group.querySelector('rect')!.getBoundingClientRect();

    return [...group.querySelectorAll('text')]
      .filter((text) => {
        const { width, left, right, top, bottom } = text.getBoundingClientRect();
        const isInside =
          left >= box.left + 2 && right <= box.right - 2 && top >= box.top && bottom <= box.bottom;

        return width > 0 && !isInside;
      })
      .map((text) => text.textContent);
  });
};

const SUBTITLES = [
  'people, recruiters',
  'React Server Components',
  'MDX, YAML, zod',
  '/api/mcp · /llms.txt · /cv.md',
  'document.modelContext',
  'assistants, crawlers',
];

// The width it gets in a card on a 390px phone.
export const Phone: Story = {
  decorators: [
    (Story) => (
      <div className="w-73">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    await Promise.all(
      SUBTITLES.map((subtitle) => expect(canvas.getByText(subtitle)).not.toBeVisible()),
    );
    await expect(await getOverflowingLabels(canvasElement)).toEqual([]);
  },
};

// The narrowest width with subtitles.
export const WithSubtitles: Story = {
  decorators: [
    (Story) => (
      <div className="w-md">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    await Promise.all(
      SUBTITLES.map((subtitle) => expect(canvas.getByText(subtitle)).toBeVisible()),
    );
    await expect(await getOverflowingLabels(canvasElement)).toEqual([]);
  },
};
