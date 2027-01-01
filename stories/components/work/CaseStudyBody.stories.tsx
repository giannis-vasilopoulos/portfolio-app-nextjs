import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { allCaseStudies } from 'content-collections';
import { expect } from 'storybook/test';
import { CaseStudyBody } from 'components/work/case-study-body/CaseStudyBody';

const getMdx = (slug: string): string => {
  const caseStudy = allCaseStudies.find((study) => study.slug === slug);

  if (!caseStudy) throw new Error(`No case study "${slug}" in content/case-studies`);

  return caseStudy.mdx;
};

const meta = {
  title: 'Components/Work/CaseStudyBody',
  component: CaseStudyBody,
  parameters: { layout: 'fullscreen' },
  args: { mdx: getMdx('agent-readable-portfolio') },
} satisfies Meta<typeof CaseStudyBody>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Key decisions' })).toHaveAttribute(
      'id',
      'key-decisions',
    );
    await expect(canvas.getByRole('rowheader', { name: 'Always shippable' })).toBeVisible();
    await expect(canvas.getByRole('columnheader', { name: 'Chose' })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'JavaScript' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Back to reference 1' })).toHaveTextContent('↑');

    const notes = canvas.getByRole('region', { name: 'Notes' });
    await expect(notes).toBeVisible();
    await expect(notes.querySelector('p')).not.toHaveTextContent('§');

    const markers = [...canvasElement.querySelectorAll<HTMLAnchorElement>('a[data-footnote-ref]')];
    await expect(markers.length).toBeGreaterThan(0);

    const unlinked = markers.filter(({ id, hash }) => {
      const note = document.getElementById(hash.slice(1));

      return !note?.querySelector(`a[href="#${id}"]`);
    });
    await expect(unlinked).toHaveLength(0);

    // 72px: the sticky header would cover a target that stops higher.
    const covered = [...canvasElement.querySelectorAll('[id]')].filter(
      (target) => Number.parseFloat(getComputedStyle(target).scrollMarginTop) < 72,
    );
    await expect(covered).toHaveLength(0);
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};

// Its five-column table is wider than a phone: the table scrolls, the page doesn't.
export const WideTablePhone: Story = {
  args: { mdx: getMdx('svenskafans-rebuild') },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const tables = canvas.getAllByRole('figure', { name: /^Table/ });
    await expect(tables.some((table) => table.scrollWidth > table.clientWidth)).toBe(true);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};
