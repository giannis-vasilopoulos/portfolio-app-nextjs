import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { ContactSection } from 'components/home/contact-section/ContactSection';

const meta = {
  title: 'Components/Home/ContactSection',
  component: ContactSection,
  parameters: { layout: 'fullscreen' },
  args: {
    number: 2,
    email: 'hello@example.com',
    contactNote: 'Looking for Lead / Staff Frontend roles. I reply within 1–2 days.',
    links: {
      website: 'https://example.com/',
      github: 'https://github.com/example',
      linkedin: 'https://www.linkedin.com/in/example/',
    },
  },
} satisfies Meta<typeof ContactSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Let’s build something precise.' }),
    ).toHaveAttribute('id', 'contact');
    await expect(canvas.getByText('§ 02')).toBeVisible();
    await expect(canvas.getByText(/I reply within/)).toBeVisible();
    await expect(canvas.getByText('hello@example.com')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Copy email address' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/example/',
    );
    await expect(canvas.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/example',
    );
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

export const WithoutEmail: Story = {
  args: { email: undefined, contactNote: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /Copy/ })).toBeNull();
    await expect(canvas.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  },
};
