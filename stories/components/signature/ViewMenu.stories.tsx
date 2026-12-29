import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { ViewMenu } from 'components/signature/view-menu/ViewMenu';
import { preloadAgentViewPage } from './preload-agent-view-page';

const meta = {
  title: 'Components/Signature/ViewMenu',
  component: ViewMenu,
  // Base UI's focus guards are focusable on purpose: they hand focus on as soon as they get it.
  parameters: { a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } } },
  beforeEach: preloadAgentViewPage,
  decorators: [
    (Story) => (
      <AgentViewProvider>
        <Story />
      </AgentViewProvider>
    ),
  ],
} satisfies Meta<typeof ViewMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'View as: Human' });
    await expect(trigger.offsetHeight).toBeGreaterThanOrEqual(44);
    await userEvent.click(trigger);
    const menu = await screen.findByRole('menu', { name: 'View as: Human' });
    await waitFor(() => expect(getComputedStyle(menu).opacity).toBe('1'));
    const human = screen.getByRole('menuitemradio', { name: /^Human/ });
    const agent = screen.getByRole('menuitemradio', { name: /^Agent/ });
    await expect(human).toBeChecked();
    await expect(agent).not.toBeChecked();
    // The check mark, so the choice doesn't hang on colour.
    await expect(human.querySelectorAll('svg')).toHaveLength(2);
    await expect(agent.querySelectorAll('svg')).toHaveLength(1);
    await expect(agent).toHaveTextContent('What AI tools read');
    await expect(agent.offsetHeight).toBeGreaterThanOrEqual(44);
  },
};

export const Agent: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View as: Human' }));
    const agent = await screen.findByRole('menuitemradio', { name: /^Agent/ });
    await userEvent.click(agent);
    // The tap shows at once, while the menu closes.
    await expect(agent).toBeChecked();
    const trigger = await canvas.findByRole('button', { name: 'View as: Agent' });
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('menuitemradio', { name: /^Human/ })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}{Enter}');
    const trigger = await canvas.findByRole('button', { name: 'View as: Agent' });
    await expect(trigger).toHaveFocus();
    // Closing without a pick changes nothing.
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveAccessibleName('View as: Agent');
    await expect(trigger).toHaveFocus();
  },
};
