import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { preloadAgentViewPage } from './preload-agent-view-page';

const meta = {
  title: 'Components/Signature/AgentToggle',
  component: AgentToggle,
  beforeEach: preloadAgentViewPage,
  decorators: [
    (Story) => (
      <AgentViewProvider>
        <Story />
      </AgentViewProvider>
    ),
  ],
} satisfies Meta<typeof AgentToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Human: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'View as' })).toBeVisible();
    await expect(canvas.getByRole('radio', { name: 'Human' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Agent' })).not.toBeChecked();
  },
};

export const Agent: Story = {
  play: async ({ canvas }) => {
    const agent = canvas.getByRole('radio', { name: 'Agent' });
    await userEvent.click(agent);
    await waitFor(() => expect(agent).toBeChecked());
    await expect(agent).toHaveFocus();
  },
};

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const human = canvas.getByRole('radio', { name: 'Human' });
    const agent = canvas.getByRole('radio', { name: 'Agent' });
    // One tab stop, arrows move inside it.
    await userEvent.tab();
    await expect(human).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(agent).toBeChecked());
    await expect(agent).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(human).toBeChecked());
  },
};
