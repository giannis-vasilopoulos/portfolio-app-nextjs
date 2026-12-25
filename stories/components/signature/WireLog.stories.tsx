import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent } from 'storybook/test';
import type { Exchange } from 'components/signature/agent-view/agent-view.types';
import { WireLog } from 'components/signature/agent-view/WireLog';

const meta = {
  title: 'Components/Signature/WireLog',
  component: WireLog,
} satisfies Meta<typeof WireLog>;

export default meta;
type Story = StoryObj<typeof meta>;

const createExchange = (
  id: number,
  method: string,
  settled: Pick<Exchange, 'reply' | 'ms'> & { readonly toolName?: string } = {},
): Exchange => {
  const { toolName, ...outcome } = settled;
  const params = {
    ...(toolName && { name: toolName }),
    _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' },
  };

  return { request: { jsonrpc: '2.0', id, method, params }, ...outcome };
};

const tools = ['get_profile', 'get_cv'].map((name) => ({ name, description: `About ${name}` }));

const connection = [
  createExchange(1, 'server/discover', { reply: { result: {} }, ms: 41 }),
  createExchange(2, 'tools/list', { reply: { result: { tools } }, ms: 12 }),
];

const createCallArgs = (
  outcome: Pick<Exchange, 'reply' | 'ms'> = {},
): { readonly exchanges: readonly Exchange[] } => ({
  exchanges: [...connection, createExchange(3, 'tools/call', { toolName: 'get_cv', ...outcome })],
});

const internalError = { error: { code: -32603, message: 'internal error' } };

export const Connected: Story = {
  args: { exchanges: connection },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('connected')).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent('tools/list: result · 2 tools');

    const frame = canvas.getByText('result · 2 tools');
    const payload = canvas.getByText(/"About get_cv"/);
    await expect(payload).not.toBeVisible();
    await userEvent.click(frame);
    await expect(payload).toBeVisible();
  },
};

export const Running: Story = {
  args: createCallArgs(),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('running')).toBeVisible();
    await expect(canvas.getByText('pending')).toBeVisible();
    // Only an outcome is announced.
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

export const ErrorFrame: Story = {
  args: createCallArgs({ reply: internalError, ms: 9 }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('error')).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'tools/call get_cv: error -32603 · internal error',
    );
    // An error frame starts open.
    await expect(canvas.getByText(/"message": "internal error"/)).toBeVisible();
  },
};

export const NoReply: Story = {
  args: createCallArgs({ ms: 30 }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('error')).toBeVisible();
    await expect(canvas.getByText('no valid reply')).toBeVisible();
    // Nothing came back, so the log shows no received frame for it.
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5);
  },
};

export const Phone: Story = {
  args: ErrorFrame.args,
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    const log = canvas.getByRole('region', { name: 'Wire log' });
    await expect(log.scrollWidth).toBe(log.clientWidth);
  },
};
