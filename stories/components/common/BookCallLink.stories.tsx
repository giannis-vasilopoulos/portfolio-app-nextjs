import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { BookCallLink } from 'components/common/book-call-link/BookCallLink';

const meta = {
  title: 'Components/Common/BookCallLink',
  component: BookCallLink,
  args: { href: 'https://cal.com/example' },
} satisfies Meta<typeof BookCallLink>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Book a call' });
    await expect(link).toHaveAttribute('href', 'https://cal.com/example');
    await expect(link.offsetHeight).toBeGreaterThanOrEqual(44);
  },
};
