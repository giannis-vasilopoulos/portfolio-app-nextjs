import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { WebMcpTools } from 'components/common/web-mcp-tools/WebMcpTools';
import { getWebMcpTools } from 'lib/webmcp';
import { CodePreview } from '../../CodePreview';

const registerTool = fn<ModelContext['registerTool']>(async () => undefined);

const meta = {
  title: 'Components/Common/WebMcpTools',
  component: WebMcpTools,
  args: {
    profile: {
      bio: 'Building for {years} years.',
      since: '2016-01',
      links: {
        website: 'https://example.com/',
        github: 'https://github.com/ada',
        linkedin: 'https://www.linkedin.com/in/ada/',
      },
    },
  },
  render: (args) => (
    <>
      <WebMcpTools {...args} />
      <CodePreview
        label="Registered with document.modelContext"
        code={JSON.stringify(
          getWebMcpTools(args.profile).map(({ execute, ...tool }) =>
            Object.assign(tool, { returns: execute({}) }),
          ),
          null,
          2,
        )}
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
  play: async () => {
    await waitFor(() =>
      expect(registerTool.mock.calls.map(([tool]) => tool.name)).toEqual([
        'get_portfolio_summary',
        'get_contact_links',
      ]),
    );
    const [[summary]] = registerTool.mock.calls;
    await expect(JSON.stringify(summary.execute({}))).toMatch(
      /^{"summary":"Building for \d+ years\."}$/,
    );
  },
};
