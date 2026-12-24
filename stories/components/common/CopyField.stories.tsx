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

const getOpacity = (element: Element): string => getComputedStyle(element).opacity;

export const Copied: Story = {
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const button = canvas.getByRole('button');
    const { width } = button.getBoundingClientRect();
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await userEvent.click(canvas.getByRole('button', { name: 'Copy email address' }));
    await expect(writeText).toHaveBeenCalledWith('ada@example.com');
    await expect(canvas.getByRole('button', { name: 'Copied email address' })).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied to clipboard');
    // The labels swap in place, then the tick draws.
    await waitFor(() => expect(getOpacity(canvas.getByText('Copied'))).toBe('1'));
    await expect(getOpacity(canvas.getByText('Copy'))).toBe('0');
    const tick = canvasElement.querySelector('path[pathLength]')!;
    await waitFor(() => expect(getComputedStyle(tick).strokeDashoffset).toBe('0px'));
    await expect(button.getBoundingClientRect().width).toBe(width);
    await waitFor(
      () => expect(canvas.getByRole('button', { name: 'Copy email address' })).toBeVisible(),
      { timeout: 3000 },
    );
    // Axe would read the label mid-fade.
    await waitFor(() => expect(getOpacity(canvas.getByText('Copy'))).toBe('1'));
  },
};

export const ReducedMotion: Story = {
  globals: { motion: 'reduce' },
  play: async ({ canvas }) => {
    spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await expect(getComputedStyle(canvas.getByText('Copied')).transitionProperty).not.toContain(
      'opacity',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Copy email address' }));
    await expect(canvas.getByRole('button', { name: 'Copied email address' })).toBeVisible();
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

export const Phone: Story = {
  args: { value: 'ada.lovelace@example.co' },
  globals: { viewport: { value: 'phone' } },
  decorators: [
    // The contact section's side padding on a phone.
    (Story) => (
      <div className="px-5">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const value = canvas.getByText('ada.lovelace@example.co');
    const lineHeight = Number.parseFloat(getComputedStyle(value).lineHeight);
    await expect(value.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
  },
};
