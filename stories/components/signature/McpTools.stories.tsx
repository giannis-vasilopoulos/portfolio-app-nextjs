import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent, within } from 'storybook/test';
import { McpTools } from 'components/signature/agent-view/McpTools';

const tools = [
  {
    name: 'get_profile',
    description:
      'Who Ada Lovelace is: role, bio, availability, stack, education, languages and contact links.',
  },
  { name: 'get_cv', description: 'Ada Lovelace’s full CV as markdown, with its public URL.' },
];

const RESULTS: Record<string, object> = {
  'server/discover': { supportedVersions: ['2026-07-28'] },
  'tools/list': { tools },
  'tools/call': { structuredContent: { name: 'Ada Lovelace' } },
};

const mockServer = (results: Record<string, object>): void => {
  spyOn(globalThis, 'fetch').mockImplementation((_, init) => {
    const method = new Headers(init?.headers).get('mcp-method') ?? '';

    // A method without a result never answers.
    return method in results
      ? Promise.resolve(Response.json({ jsonrpc: '2.0', result: results[method] }))
      : Promise.race([]);
  });
};

const meta = {
  title: 'Components/Signature/McpTools',
  component: McpTools,
  beforeEach: () => mockServer(RESULTS),
} satisfies Meta<typeof McpTools>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CallsATool: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('TOOLS · 2')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Call get_cv' }));

    const log = within(canvas.getByRole('region', { name: 'Wire log' }));
    await expect(await log.findByText('tools/call get_cv')).toBeVisible();
    await expect(await log.findByText('connected')).toBeVisible();
    await expect(log.getAllByRole('listitem')).toHaveLength(6);
  },
};

export const Running: Story = {
  beforeEach: () => {
    const { 'tools/call': _, ...results } = RESULTS;
    mockServer(results);
  },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Call get_cv' }));
    const button = await canvas.findByRole('button', { name: 'Running… get_cv' });
    await expect(button).toHaveFocus();
    // A second click while it runs sends nothing.
    await userEvent.click(button);
    await expect(canvas.getAllByText('tools/call get_cv')).toHaveLength(1);
  },
};

export const Failed: Story = {
  beforeEach: () => {
    spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'Couldn’t load the MCP tools.',
    );
    await expect(canvas.getByText('no valid reply')).toBeVisible();
  },
};

export const Phone: Story = {
  ...CallsATool,
  globals: { viewport: { value: 'phone' } },
};

const mockSlowList = (): void => {
  const { 'tools/list': _, ...results } = RESULTS;
  mockServer(results);
};

export const Loading: Story = {
  beforeEach: mockSlowList,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('tools/list')).toBeVisible();
    await expect(canvas.getByText('Loading…')).toBeVisible();
  },
};

// The log waits for the tools above it, so it doesn't jump when they arrive.
export const PhoneLoading: Story = {
  beforeEach: mockSlowList,
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('tools/list')).not.toBeVisible();
    await expect(canvas.getByText('Loading…')).toBeVisible();
  },
};

export const PhoneFailed: Story = {
  ...Failed,
  globals: { viewport: { value: 'phone' } },
};
