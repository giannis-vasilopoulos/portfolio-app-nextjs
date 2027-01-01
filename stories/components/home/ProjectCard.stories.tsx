import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { ProjectCard } from 'components/home/selected-work-section/ProjectCard';

const meta = {
  title: 'Components/Home/ProjectCard',
  component: ProjectCard,
  parameters: { layout: 'fullscreen' },
  args: {
    caseStudy: {
      slug: 'analytical-engine',
      title: 'An engine that reads punched cards',
      fig: 2,
      year: 2026,
      role: 'Lead Engineer',
      outcome: 'One mill, one store, and programs on cards.',
      tech: ['Brass', 'Steam', 'Punched cards'],
    },
    thumbnail: (
      <div
        data-testid="thumbnail"
        className="grid h-48 place-items-center"
      >
        Figure
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <main className="p-5">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const card = canvas.getByRole('article');
    const link = canvas.getByRole('link', { name: 'An engine that reads punched cards' });
    await expect(link).toHaveAttribute('href', '/work/analytical-engine');
    await expect(canvas.getByText('fig. 02 · 2026 · Lead Engineer')).toBeVisible();

    // Wide: figure beside the text.
    const figure = canvas.getByTestId('thumbnail').getBoundingClientRect();
    await expect(figure.right).toBeLessThan(link.getBoundingClientRect().left);

    // The link covers the card, so a click on any part opens the study.
    const { left, bottom } = card.getBoundingClientRect();
    await expect(document.elementFromPoint(left + 8, bottom - 8)).toBe(link);

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(card).outlineStyle).toBe('solid');
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const figure = canvas.getByTestId('thumbnail').getBoundingClientRect();
    await expect(figure.bottom).toBeLessThan(canvas.getByRole('link').getBoundingClientRect().top);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};

export const RequiredFieldsOnly: Story = {
  args: {
    caseStudy: { ...meta.args.caseStudy, role: undefined },
    thumbnail: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('fig. 02 · 2026')).toBeVisible();
  },
};
