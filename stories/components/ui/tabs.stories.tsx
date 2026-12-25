import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/ui/tabs';

const clients = ['Claude Code', 'Claude Desktop', 'Cursor', 'ChatGPT'];

const meta = {
  title: 'Components/UI/Tabs',
  component: Tabs,
  args: { defaultValue: 'Claude Code' },
  render: (args) => (
    <Tabs {...args}>
      <TabsList
        aria-label="Client"
        className="border-b border-border px-1.5"
      >
        {clients.map((client) => (
          <TabsTrigger
            key={client}
            value={client}
          >
            {client}
          </TabsTrigger>
        ))}
      </TabsList>
      {clients.map((client) => (
        <TabsContent
          key={client}
          value={client}
          className="p-4"
        >
          Setup for {client}
        </TabsContent>
      ))}
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const getIndicator = (root: HTMLElement): Element =>
  root.querySelector('[data-slot=tabs-indicator]')!;

const expectUnderlined = async (root: HTMLElement, tab: HTMLElement): Promise<void> => {
  await waitFor(async () => {
    const line = getIndicator(root).getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    await expect(line.left).toBeCloseTo(box.left, 0);
    await expect(line.width).toBeCloseTo(box.width, 0);
    await expect(line.bottom).toBeCloseTo(box.bottom, 0);
  });
};

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    await expectUnderlined(canvasElement, canvas.getByRole('tab', { name: 'Claude Code' }));
    const cursor = canvas.getByRole('tab', { name: 'Cursor' });
    await userEvent.click(cursor);
    await expect(cursor).toHaveAttribute('aria-selected', 'true');
    await expect(await canvas.findByRole('tabpanel', { name: 'Cursor' })).toHaveTextContent(
      'Setup for Cursor',
    );
    await expectUnderlined(canvasElement, cursor);
  },
};

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    const desktop = canvas.getByRole('tab', { name: 'Claude Desktop' });
    await expect(desktop).toHaveFocus();
    // Arrows only move focus; Space selects.
    await expect(desktop).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard(' ');
    await expect(await canvas.findByRole('tabpanel', { name: 'Claude Desktop' })).toHaveTextContent(
      'Setup for Claude Desktop',
    );
  },
};

export const ReducedMotion: Story = {
  globals: { motion: 'reduce' },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(getIndicator(canvasElement)).toBeInTheDocument());
    await expect(getComputedStyle(getIndicator(canvasElement)).transitionProperty).not.toContain(
      'translate',
    );
    const chatGpt = canvas.getByRole('tab', { name: 'ChatGPT' });
    await userEvent.click(chatGpt);
    await expectUnderlined(canvasElement, chatGpt);
  },
};

export const Phone: Story = {
  args: { defaultValue: 'ChatGPT' },
  globals: { viewport: { value: 'phone' } },
  decorators: [
    // The page's side padding on a phone.
    (Story) => (
      <div className="px-5">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const first = canvas.getByRole('tab', { name: 'Claude Code' });
    const last = canvas.getByRole('tab', { name: 'ChatGPT' });
    // The tabs wrap to a second row and the underline follows.
    await expect(last.getBoundingClientRect().top).toBeGreaterThan(
      first.getBoundingClientRect().top,
    );
    await expectUnderlined(canvasElement, last);
  },
};
