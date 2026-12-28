import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { AgentsSection } from 'components/home/agents-section/AgentsSection';

const meta = {
  title: 'Components/Home/AgentsSection',
  component: AgentsSection,
  parameters: { layout: 'fullscreen' },
  args: { number: 1, mcpUrl: 'https://ada.example.com/api/mcp' },
} satisfies Meta<typeof AgentsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'This site talks to agents.' }),
    ).toHaveAttribute('id', 'agents');
    await expect(canvas.getByText('§ 01')).toBeVisible();
    await expect(canvas.getByRole('radio', { name: 'Human' })).toBeChecked();
    await expect(canvas.getByRole('region', { name: 'Add me to your AI' })).toBeVisible();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    // The header hides its toggle on phones, so this one has to show.
    await expect(canvas.getByRole('radiogroup', { name: 'View as' })).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};
