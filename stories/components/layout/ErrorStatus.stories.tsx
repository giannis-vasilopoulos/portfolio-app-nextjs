import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ErrorStatus } from 'components/layout/error-status/ErrorStatus';

const meta = {
  title: 'Components/Layout/ErrorStatus',
  component: ErrorStatus,
  parameters: { layout: 'fullscreen' },
  args: { error: new Error('secret detail'), onRetry: fn() },
} satisfies Meta<typeof ErrorStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole('alert');
    await expect(alert).toContainElement(canvas.getByRole('heading', { level: 1 }));
    await expect(alert).not.toHaveTextContent(/secret detail|Error ID/);
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};

export const WithDigest: Story = {
  args: { error: Object.assign(new Error('secret detail'), { digest: '2338062414' }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Error ID: 2338062414');
    await expect(canvas.getByRole('alert')).not.toHaveTextContent('secret detail');
  },
};

// Client code can throw anything, not only an `Error`.
export const ThrownString: Story = {
  args: { error: 'secret detail' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).not.toHaveTextContent(/secret detail|Error ID/);
  },
};
