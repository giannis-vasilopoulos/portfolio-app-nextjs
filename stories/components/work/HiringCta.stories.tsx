import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { HiringCta } from 'components/work/hiring-cta/HiringCta';

const meta = {
  title: 'Components/Work/HiringCta',
  component: HiringCta,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
} satisfies Meta<typeof HiringCta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Hiring for this kind of work?' }),
    ).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    await expect(canvas.getByRole('button', { name: 'Download CV (PDF)' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Book a call' })).toBeNull();
  },
};

export const WithCalLink: Story = {
  args: { calLink: 'https://cal.com/example' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Book a call' })).toHaveAttribute(
      'href',
      'https://cal.com/example',
    );
  },
};

export const Phone: Story = {
  args: { calLink: 'https://cal.com/example' },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const contact = canvas.getByRole('link', { name: 'Get in touch' }).getBoundingClientRect();
    const cv = canvas.getByRole('button', { name: 'Download CV (PDF)' }).getBoundingClientRect();
    await expect(cv.top).toBeGreaterThan(contact.bottom);
    await expect(cv.width).toBe(contact.width);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};
