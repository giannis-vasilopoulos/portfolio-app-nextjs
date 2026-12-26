import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent, waitFor } from 'storybook/test';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';
import { AgentViewPage } from 'components/signature/agent-view-page/AgentViewPage';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';

const meta = {
  title: 'Components/Signature/AgentViewPage',
  component: AgentViewPage,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
  },
  beforeEach: () => {
    spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response('# Ada Lovelace', {
          headers: { 'content-type': 'text/markdown; charset=utf-8' },
        }),
      ),
    );
  },
  decorators: [
    (Story) => (
      <main
        id="main"
        tabIndex={-1}
      >
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AgentViewPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Home — Agent View');
    await expect(canvas.getByText('§ Home · Agent View on')).toBeVisible();
    await expect(canvas.getByText(/this is what tools read on/)).toHaveTextContent('read on /.');
    await expect(await canvas.findByText('# Ada Lovelace')).toBeVisible();
  },
};

export const OtherPage: Story = {
  parameters: { nextjs: { navigation: { pathname: '/about' } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '/about — Agent View',
    );
    await expect(await canvas.findByText('# Ada Lovelace')).toBeVisible();
  },
};

export const BackToHuman: Story = {
  decorators: [
    (Story) => (
      <AgentViewProvider>
        <AgentToggle />
        <Story />
      </AgentViewProvider>
    ),
  ],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Agent' }));
    await waitFor(() => expect(canvas.getByRole('radio', { name: 'Agent' })).toBeChecked());

    await userEvent.click(canvas.getByRole('button', { name: 'Back to Human view' }));
    await waitFor(() => expect(canvas.getByRole('radio', { name: 'Human' })).toBeChecked());
    await expect(canvas.getByRole('main')).toHaveFocus();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('# Ada Lovelace')).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};
