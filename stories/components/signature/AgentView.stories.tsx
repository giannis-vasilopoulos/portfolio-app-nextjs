import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, spyOn, userEvent } from 'storybook/test';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { AgentView } from 'components/signature/agent-view/AgentView';

const markdown = `# Ada Lovelace

> Analyst of the Analytical Engine

## Experience

- **Analyst**, Analytical Engine (1842 – 1843): published the first algorithm, with a very long link https://example.com/notes/on-the-analytical-engine/note-g`;

const markdownHeaders = { 'content-type': 'text/markdown; charset=utf-8' };

const person = { '@type': 'Person', name: 'Ada <Lovelace>' };

const meta = {
  title: 'Components/Signature/AgentView',
  component: AgentView,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: '/about' } } },
  beforeEach: () => {
    // A new Response each time: a body can be read only once.
    spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(markdown, { headers: markdownHeaders })),
    );
  },
} satisfies Meta<typeof AgentView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Markdown: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/# Ada Lovelace/)).toBeVisible();
    await expect(globalThis.fetch).toHaveBeenCalledWith('/about', {
      headers: { Accept: 'text/markdown' },
    });
  },
};

export const StructuredData: Story = {
  decorators: [
    (Story) => (
      <>
        <JsonLd data={person} />
        <Story />
      </>
    ),
  ],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'JSON-LD' }));
    const panel = await canvas.findByRole('tabpanel', { name: 'JSON-LD' });
    await expect(panel.querySelector('pre')).toHaveTextContent(
      '{ "@type": "Person", "name": "Ada <Lovelace>" }',
    );
  },
};

export const Loading: Story = {
  beforeEach: () => {
    // Never settles, so the panel stays in its loading state.
    spyOn(globalThis, 'fetch').mockReturnValue(Promise.race([]));
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading…')).toBeVisible();
  },
};

export const Failed: Story = {
  beforeEach: () => {
    spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Couldn’t load the Markdown');
    // This story renders no JSON-LD script, so that tab fails too.
    await userEvent.click(canvas.getByRole('tab', { name: 'JSON-LD' }));
    await expect(await canvas.findByText(/Couldn’t load the JSON-LD/)).toBeVisible();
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
    const code = await canvas.findByText(/# Ada Lovelace/);
    const block = code.closest('pre')!;
    // The long link wraps, so nothing scrolls sideways.
    await expect(block.scrollWidth).toBe(block.clientWidth);
  },
};
