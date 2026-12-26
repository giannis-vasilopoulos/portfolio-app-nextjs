import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { HeroSection } from 'components/home/hero-section/HeroSection';

const meta = {
  title: 'Components/Home/HeroSection',
  component: HeroSection,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
  args: {
    name: 'Giannis Vasilopoulos',
    role: 'Lead Frontend Engineer · Frontend Architecture',
    since: '2016-07',
    headline:
      'Lead Frontend Engineer focused on frontend architecture, building fast, accessible, AI-native products.',
    headlineHighlight: 'AI-native',
    availability: { roleType: 'Staff Frontend', location: 'Remote', from: 'March 2027' },
    cv: { updated: '2026-12-07', size: '169 KB' },
  },
} satisfies Meta<typeof HeroSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Giannis Vasilopoulos' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Giannis Vasilopoulos',
    );
    await expect(
      canvas.getByText('Fig. 0 — Lead Frontend Engineer · Frontend Architecture · since 2016'),
    ).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    await expect(canvas.getByRole('button', { name: 'Download CV (PDF)' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
    await expect(canvas.getByText('CV updated December 2026')).toBeVisible();
    await expect(canvas.getByText(/^Available ·/)).toBeVisible();
    await expect(canvas.getByText('AI-native')).toHaveClass('text-brand-ink');
  },
};

export const WithoutAvailability: Story = {
  args: { availability: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/^Available ·/)).toBeNull();
  },
};
