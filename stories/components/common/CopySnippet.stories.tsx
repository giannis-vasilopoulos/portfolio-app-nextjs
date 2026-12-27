import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent, waitFor } from 'storybook/test';
import { CopySnippet } from 'components/common/copy-snippet/CopySnippet';

const code = 'claude mcp add --transport http ada https://ada.example.com/api/mcp';

const meta = {
  title: 'Components/Common/CopySnippet',
  component: CopySnippet,
  args: { code, label: 'command' },
} satisfies Meta<typeof CopySnippet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Copied: Story = {
  play: async ({ canvas }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const button = canvas.getByRole('button', { name: 'Copy command' });
    await userEvent.click(button);
    await expect(writeText).toHaveBeenCalledWith(code);
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied to clipboard');
    await expect(button).toHaveAttribute('data-state', 'copied');
    await waitFor(() => expect(button).toHaveAttribute('data-state', 'idle'), { timeout: 3000 });
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

export const Failed: Story = {
  play: async ({ canvas }) => {
    spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    const button = canvas.getByRole('button', { name: 'Copy command' });
    await userEvent.click(button);
    await expect(canvas.getByRole('status')).toHaveTextContent('Copy failed');
    await expect(button).toHaveAttribute('data-state', 'error');
    // The status asks to select the text, so one click must select all of it.
    await expect(getComputedStyle(canvas.getByText(code)).userSelect).toBe('all');
  },
};

export const MultiLine: Story = {
  args: {
    code: JSON.stringify({ mcpServers: { ada: { url: 'https://ada.example.com' } } }, null, 2),
  },
  play: async ({ canvas, args }) => {
    const snippet = canvas.getByText(/mcpServers/);
    await expect(snippet.textContent).toBe(args.code);
    await expect(getComputedStyle(snippet).whiteSpace).toBe('pre-wrap');
  },
};

export const Smallest: Story = {
  globals: { viewport: { value: 'smallest' } },
  play: async ({ canvas }) => {
    const block = canvas.getByText(code).closest('pre')!;
    // The code wraps, so nothing hides behind a sideways scroll.
    await expect(block.scrollWidth).toBe(block.clientWidth);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
    const { width, height } = canvas.getByRole('button').getBoundingClientRect();
    await expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  },
};
