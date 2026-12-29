import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { ViewSheet } from 'components/signature/view-sheet/ViewSheet';
import { mockMarkdownFetch } from './mock-markdown-fetch';
import { preloadAgentViewPage } from './preload-agent-view-page';

const person = { '@type': 'Person', name: 'Ada Lovelace' };

const meta = {
  title: 'Components/Signature/ViewSheet',
  component: ViewSheet,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: '/' } } },
  args: {
    children: (
      <>
        <JsonLd data={person} />
        <p>The page people read.</p>
      </>
    ),
  },
  beforeEach: [mockMarkdownFetch, preloadAgentViewPage],
  decorators: [
    (Story) => (
      <AgentViewProvider>
        <AgentToggle />
        <Story />
      </AgentViewProvider>
    ),
  ],
} satisfies Meta<typeof ViewSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Human: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The page people read.')).toBeVisible();
    await expect(canvas.queryByRole('heading', { name: 'Home — Agent View' })).toBeNull();
  },
};

export const Agent: Story = {
  play: async ({ canvas }) => {
    const page = canvas.getByText('The page people read.');
    await userEvent.click(canvas.getByRole('radio', { name: 'Agent' }));
    await expect(await canvas.findByRole('heading', { name: 'Home — Agent View' })).toBeVisible();
    await expect(await canvas.findByText('# Ada Lovelace')).toBeVisible();
    // Hidden, not gone: the JSON-LD tab still finds the page's script.
    await expect(page.checkVisibility()).toBe(false);
    await userEvent.click(canvas.getByRole('tab', { name: 'JSON-LD' }));
    const panel = await canvas.findByRole('tabpanel', { name: 'JSON-LD' });
    await waitFor(() => expect(panel).toHaveTextContent('"name": "Ada Lovelace"'));
  },
};
