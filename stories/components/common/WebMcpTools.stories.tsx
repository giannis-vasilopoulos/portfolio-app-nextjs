import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { WebMcpTools } from 'components/common/web-mcp-tools/WebMcpTools';
import { CodePreview } from '../../CodePreview';

const registerTool = fn<ModelContext['registerTool']>(async () => undefined);

const meta = {
  title: 'Components/Common/WebMcpTools',
  component: WebMcpTools,
  args: {
    tools: [
      {
        name: 'get_profile',
        title: 'Get profile',
        description: 'Who Ada is.',
        result: { bio: 'Building for 10 years.' },
      },
      {
        name: 'get_experience',
        title: 'Get experience',
        description: 'Where Ada worked.',
        result: { experience: [] },
      },
    ],
  },
  render: (args) => (
    <>
      <WebMcpTools {...args} />
      <CodePreview
        label="Registered with document.modelContext"
        code={JSON.stringify(args.tools, null, 2)}
      />
    </>
  ),
  // Chromium ships no WebMCP yet, so the story provides document.modelContext.
  beforeEach: () => {
    registerTool.mockClear();
    Object.defineProperty(document, 'modelContext', {
      value: { registerTool },
      configurable: true,
    });
    return () => {
      Reflect.deleteProperty(document, 'modelContext');
    };
  },
} satisfies Meta<typeof WebMcpTools>;

export default meta;

export const Registered: StoryObj<typeof meta> = {
  play: async ({ args }) => {
    await waitFor(() =>
      expect(registerTool.mock.calls.map(([tool]) => tool.name)).toEqual(
        args.tools.map(({ name }) => name),
      ),
    );
    const [[profile]] = registerTool.mock.calls;
    await expect(profile.execute({})).toEqual({ bio: 'Building for 10 years.' });
  },
};
