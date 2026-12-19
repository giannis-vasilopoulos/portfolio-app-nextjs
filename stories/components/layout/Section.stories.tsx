import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Link from 'next/link';
import { expect } from 'storybook/test';
import { Section } from 'components/layout/section/Section';

const meta = {
  title: 'Components/Layout/Section',
  component: Section,
  parameters: { layout: 'fullscreen' },
  args: {
    id: 'experience',
    number: 4,
    title: 'Experience',
    children: <p>Section content.</p>,
  },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Experience' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();
    await expect(canvas.getByText('§ 04')).toBeVisible();
    // Chromium has scroll timelines, so the GV 1.3 reveal (8px rise) applies.
    await expect(getComputedStyle(canvas.getByRole('region')).animationName).toBe('gv-rise');
  },
};

export const WithLedeAndAction: Story = {
  args: {
    lede: 'Ten years of shipping for the web, newest first.',
    action: <Link href="/about">Full stack on About →</Link>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Full stack on About →' })).toBeVisible();
  },
};

export const AboveTheFold: Story = {
  args: { shouldReveal: false },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('region')).animationName).toBe('none');
  },
};
