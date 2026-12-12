import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent, waitFor } from 'storybook/test';
import { CopyField } from 'components/common/copy-field/CopyField';

const meta = {
  title: 'Components/Common/CopyField',
  component: CopyField,
  args: { value: 'ada@example.com', label: 'email address' },
} satisfies Meta<typeof CopyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Copied: Story = {
  play: async ({ canvas }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await userEvent.click(canvas.getByRole('button', { name: 'Copy email address' }));
    await expect(writeText).toHaveBeenCalledWith('ada@example.com');
    await expect(canvas.getByRole('button', { name: 'Copied email address' })).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied to clipboard');
    await waitFor(
      () => expect(canvas.getByRole('button', { name: 'Copy email address' })).toBeVisible(),
      { timeout: 3000 },
    );
  },
};

export const Failed: Story = {
  beforeEach: () => {
    spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy email address' }));
    await expect(canvas.getByRole('button', { name: 'Copy failed email address' })).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('Copy failed');
  },
};

export const WithoutClipboard: Story = {
  play: async ({ canvas }) => {
    // A synchronous throw, as when plain http pages have no navigator.clipboard.
    spyOn(navigator.clipboard, 'writeText').mockImplementation(() => {
      throw new TypeError('navigator.clipboard is undefined');
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Copy email address' }));
    await expect(canvas.getByRole('button', { name: 'Copy failed email address' })).toBeVisible();
  },
};
