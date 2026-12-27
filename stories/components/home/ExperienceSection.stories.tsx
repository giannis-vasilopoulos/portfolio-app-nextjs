import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ExperienceSection } from 'components/home/experience-section/ExperienceSection';

const meta = {
  title: 'Components/Home/ExperienceSection',
  component: ExperienceSection,
  parameters: { layout: 'fullscreen' },
  args: {
    number: 1,
    experience: [
      {
        from: '2026-08',
        role: 'Lead Frontend Engineer',
        company: 'nvisionist',
        logo: 'nvisionist',
        outcome: 'Frontend architecture, design system, agentic workflow.',
      },
      {
        from: '2023-11',
        to: '2026-07',
        role: 'Lead Frontend Engineer',
        company: 'Better Collective',
        logo: 'better-collective',
        outcome: 'Led the Next.js App Router migration.',
      },
      {
        from: '2020-05',
        to: '2023-11',
        role: 'Chapter Lead Frontend',
        company: 'Vodafone',
        logo: 'vodafone',
        outcome: 'Frontend roadmap and coding standards.',
      },
      {
        from: '2019-11',
        to: '2020-05',
        role: 'Full Stack Web Developer',
        company: 'Nelios',
        logo: 'nelios',
        outcome: 'Laravel, WordPress and React sites.',
      },
      {
        from: '2016-07',
        to: '2018-10',
        role: 'Web Developer',
        company: 'Globex',
        outcome: 'First production sites.',
      },
    ],
    stack: [
      { group: 'Languages', items: ['TypeScript', 'JavaScript'], depth: 'daily since 2016' },
      { group: 'Frameworks', items: ['React', 'Next.js'], depth: 'React since 2019' },
      { group: 'Styling & DS', items: ['Tailwind', 'shadcn/ui'], depth: 'since 2021' },
      { group: 'Testing', items: ['Vitest', 'Playwright'], depth: 'since 2020' },
      { group: 'Data', items: ['PostgreSQL'], depth: 'since 2022' },
      { group: 'Tooling', items: ['pnpm', 'oxlint'], depth: 'since 2023' },
      { group: 'Accessibility', items: ['WCAG 2.2 AA'] },
      { group: 'AI & agents', items: ['MCP', 'Vercel AI SDK'] },
    ],
  },
} satisfies Meta<typeof ExperienceSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const section = canvas.getByRole('region', { name: 'Experience' });
    await expect(section).toBeVisible();
    await expect(canvas.getByText('§ 01')).toBeVisible();
    await expect(
      within(canvas.getByRole('list', { name: 'Experience' })).getAllByRole('listitem'),
    ).toHaveLength(4);
    await expect(canvas.getByText('Full Stack Web Developer · Nelios, Globex')).toBeVisible();
    // Globex has no logo, so the strip leaves it out.
    const companies = within(canvas.getByRole('list', { name: 'Companies' }));
    await expect(
      companies.getAllByRole('img').map((logo) => logo.getAttribute('aria-label')),
    ).toEqual(['nvisionist', 'Better Collective', 'Vodafone', 'Nelios']);
    // Compact sheet: 7 of the 8 rows, in the table or the list, whichever is shown.
    await expect(
      canvas.getAllByText('Accessibility').filter((el) => el.checkVisibility()),
    ).toHaveLength(1);
    await expect(canvas.queryAllByText('AI & agents')).toHaveLength(0);
    const link = canvas.getByRole('link', { name: 'Full history and stack on About' });
    await expect(link).toHaveAttribute('href', '/about');
    // Learn-more arrow: a chevron at rest, a shaft on keyboard focus.
    const shaft = link.querySelector('.arrow-shaft')!;
    await expect(getComputedStyle(shaft).transform).toBe('matrix(0, 0, 0, 1, 0, 0)');
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(shaft).transform).toBe('none'));
  },
};

export const WithoutLogos: Story = {
  args: { experience: meta.args.experience.filter(({ company }) => company === 'Globex') },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Experience' })).toBeVisible();
    await expect(canvas.queryByRole('list', { name: 'Companies' })).toBeNull();
  },
};

export const WithoutExperience: Story = {
  args: { experience: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('list', { name: 'Experience' })).toBeNull();
    await expect(canvas.getAllByText('Languages').length).toBeGreaterThan(0);
  },
};
