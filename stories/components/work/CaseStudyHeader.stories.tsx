import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { allCaseStudies } from 'content-collections';
import { expect } from 'storybook/test';
import { CaseStudyHeader } from 'components/work/case-study-header/CaseStudyHeader';

const caseStudy = allCaseStudies.find(({ slug }) => slug === 'agent-readable-portfolio');

if (!caseStudy) throw new Error('No case study "agent-readable-portfolio" in content/case-studies');

const { slug, title, fig, year, deck, tech } = caseStudy;

const meta = {
  title: 'Components/Work/CaseStudyHeader',
  component: CaseStudyHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    caseStudy,
    figure: (
      <figure>
        <div className="grid h-55 place-items-center border border-dashed border-border-strong bg-surface md:h-90">
          Figure
        </div>
        <figcaption>A placeholder for the study&apos;s figure</figcaption>
      </figure>
    ),
  },
  decorators: [
    (Story) => (
      <main>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof CaseStudyHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(canvas.getByText('Case study · fig. 01 · 2026')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'work' })).toHaveAttribute('href', '/#work');
    const labels = canvas.getAllByRole('term').map((term) => term.textContent);
    await expect(labels).toEqual(['TL;DR', 'Role', 'Team', 'Timeline', 'Stack']);

    // Wide screens: the sheet sits beside the title, above the figure.
    const sheet = canvas.getByText('SHEET 1 · SPEC').getBoundingClientRect();
    const figure = canvas.getByRole('figure').getBoundingClientRect();
    await expect(sheet.top).toBeLessThan(figure.top);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const sheet = canvas.getByText('SHEET 1 · SPEC').getBoundingClientRect();
    const figure = canvas.getByRole('figure').getBoundingClientRect();
    await expect(figure.bottom).toBeLessThan(sheet.top);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};

export const RequiredFieldsOnly: Story = {
  args: { caseStudy: { slug, title, fig, year, deck, tech }, figure: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('term')).toHaveLength(1);
    await expect(canvas.queryByRole('figure')).toBeNull();
  },
};
