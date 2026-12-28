import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent } from 'storybook/test';
import { AddToAi } from 'components/signature/add-to-ai/AddToAi';

const mcpUrl = 'https://ada.example.com/api/mcp';

const meta = {
  title: 'Components/Signature/AddToAi',
  component: AddToAi,
  args: { mcpUrl },
} satisfies Meta<typeof AddToAi>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClaudeCode: Story = {
  play: async ({ canvas }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await expect(canvas.getByRole('region', { name: 'Add me to your AI' })).toBeVisible();
    await expect(canvas.getByText(/^This server is read-only, no sign-in\./)).toBeVisible();
    const source = canvas.getByRole('link', { name: 'Read the code' });
    await expect(source).toHaveAttribute(
      'href',
      expect.stringMatching(/\/app\/api\/mcp\/route\.ts$/),
    );
    await expect(source).toHaveAttribute('target', '_blank');
    await userEvent.click(canvas.getByRole('button', { name: 'Copy Claude Code command' }));
    await expect(writeText).toHaveBeenCalledWith(
      `claude mcp add --transport http giannis ${mcpUrl}`,
    );
  },
};

export const ClaudeDesktop: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Claude Desktop' }));
    const panel = await canvas.findByRole('tabpanel', { name: 'Claude Desktop' });
    await expect(panel).toHaveTextContent(mcpUrl);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
};

export const Cursor: Story = {
  play: async ({ canvas }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await userEvent.click(canvas.getByRole('tab', { name: 'Cursor' }));
    await canvas.findByRole('tabpanel', { name: 'Cursor' });
    await userEvent.click(canvas.getByRole('button', { name: 'Copy Cursor config' }));
    await expect(writeText).toHaveBeenCalledWith(expect.stringContaining('mcpServers'));
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  decorators: [
    // The page's side padding on a phone.
    (Story) => (
      <div className="px-5">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'ChatGPT' }));
    await expect(await canvas.findByRole('tabpanel', { name: 'ChatGPT' })).toHaveTextContent(
      'Add custom MCP server',
    );
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};
