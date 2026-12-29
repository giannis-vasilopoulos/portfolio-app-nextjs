import { useCallback, type JSX } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { useAgentView } from 'lib/agent/use-agent-view';
import { preloadAgentViewPage } from './preload-agent-view-page';

// Stands in for the site: a tall page, a short agent view, and a link that leaves it.
const Site = (): JSX.Element => {
  const { isAgentView, replotView, showHumanView } = useAgentView();
  const handleLeave = useCallback(() => showHumanView(), [showHumanView]);
  const handleRepick = useCallback(() => replotView(true), [replotView]);

  return (
    <>
      <div className="sticky top-0 flex gap-4 bg-bg">
        <AgentToggle />
        <button
          type="button"
          onClick={handleLeave}
        >
          Leave
        </button>
        <button
          type="button"
          onClick={handleRepick}
        >
          Agent again
        </button>
      </div>
      <p className={isAgentView ? 'h-[150vh]' : 'h-[400vh]'}>{isAgentView ? 'Agent' : 'Human'}</p>
    </>
  );
};

const meta = {
  title: 'Components/Signature/AgentViewProvider',
  component: AgentViewProvider,
  args: { children: <Site /> },
  beforeEach: preloadAgentViewPage,
} satisfies Meta<typeof AgentViewProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

const openAgentView = async (canvas: Parameters<NonNullable<Story['play']>>[0]['canvas']) => {
  window.scrollTo({ top: 500, behavior: 'instant' });
  await userEvent.click(canvas.getByRole('radio', { name: 'Agent' }));
  await waitFor(() => expect(canvas.getByText('Agent', { selector: 'p' })).toBeVisible());
  await expect(window.scrollY).toBe(0);
};

export const RestoresScroll: Story = {
  play: async ({ canvas }) => {
    await openAgentView(canvas);
    await userEvent.click(canvas.getByRole('radio', { name: 'Human' }));
    await waitFor(() => expect(window.scrollY).toBe(500));
  },
};

// The view menu reports a pick of the view that is already on.
export const RepickKeepsScroll: Story = {
  play: async ({ canvas }) => {
    await openAgentView(canvas);
    window.scrollTo({ top: 100, behavior: 'instant' });
    await userEvent.click(canvas.getByRole('button', { name: 'Agent again' }));
    // Long enough for a second switch to save its scroll position.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await userEvent.click(canvas.getByRole('radio', { name: 'Human' }));
    await waitFor(() => expect(window.scrollY).toBe(500));
  },
};

// Next doesn't scroll when the URL stays the same (the logo on /), so the old place has to come back.
export const LinkRestoresScroll: Story = {
  play: async ({ canvas }) => {
    await openAgentView(canvas);
    await userEvent.click(canvas.getByRole('button', { name: 'Leave' }));
    await expect(canvas.getByText('Human', { selector: 'p' })).toBeVisible();
    await expect(window.scrollY).toBe(500);
  },
};

export const OtherPageStartsAtTheTop: Story = {
  play: async ({ canvas }) => {
    const { href } = window.location;
    await openAgentView(canvas);
    // Browser Back: the path changes, Agent View stays on.
    window.history.replaceState(window.history.state, '', '/elsewhere');
    await userEvent.click(canvas.getByRole('radio', { name: 'Human' }));
    await waitFor(() => expect(canvas.getByText('Human', { selector: 'p' })).toBeVisible());
    window.history.replaceState(window.history.state, '', href);
    await expect(window.scrollY).toBe(0);
  },
};
