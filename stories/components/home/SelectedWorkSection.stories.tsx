import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SelectedWorkSection } from 'components/home/selected-work-section/SelectedWorkSection';
import { getPublishedCaseStudies } from 'lib/content/case-studies';

const meta = {
  title: 'Components/Home/SelectedWorkSection',
  component: SelectedWorkSection,
  parameters: { layout: 'fullscreen' },
  args: { number: 1, caseStudies: getPublishedCaseStudies() },
} satisfies Meta<typeof SelectedWorkSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('region', { name: 'Selected work' })).toBeVisible();
    await expect(canvas.getAllByRole('article')).toHaveLength(args.caseStudies.length);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
};

// `draft: true` on the only study is how it's taken offline.
export const NothingPublished: Story = {
  args: { caseStudies: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('region')).toBeNull();
  },
};
