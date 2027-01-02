import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { workflow } from 'content-collections';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { WorkflowLoop } from 'components/signature/workflow-loop/WorkflowLoop';

const meta = {
  title: 'Components/Signature/WorkflowLoop',
  component: WorkflowLoop,
  args: { loop: workflow.loop },
} satisfies Meta<typeof WorkflowLoop>;

export default meta;
type Story = StoryObj<typeof meta>;

const renderInBox =
  (className: string): Decorator =>
  (Story) => (
    <div className={className}>
      <Story />
    </div>
  );

// The stages only: Slice's panel holds a list of its own.
const getStages = (root: HTMLElement): readonly HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('ol > li'),
];

const isInside = (inner: Element, outer: Element): boolean => {
  const innerBox = inner.getBoundingClientRect();
  const outerBox = outer.getBoundingClientRect();
  return (
    innerBox.left >= outerBox.left &&
    innerBox.right <= outerBox.right &&
    innerBox.top >= outerBox.top &&
    innerBox.bottom <= outerBox.bottom
  );
};

const isOutsideItsStage = (stamp: HTMLElement): boolean => !isInside(stamp, stamp.closest('li')!);

const getStamps = (root: HTMLElement): readonly HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('.gv-reveal'),
];

// Stamps fade in with the scroll: at the bottom every one has arrived, so axe reads full contrast. Call it last.
const showStamps = async (root: HTMLElement): Promise<void> => {
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  await waitFor(() =>
    expect(getStamps(root).every((stamp) => getComputedStyle(stamp).opacity === '1')).toBe(true),
  );
};

export const Default: Story = {
  decorators: [renderInBox('w-328')],
  play: async ({ canvas, canvasElement }) => {
    const stages = getStages(canvasElement);
    await expect(stages).toHaveLength(8);
    await expect(
      canvas.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent),
    ).toEqual(['Start', 'Plan', 'Slice', 'Build', 'Review', 'QA', 'Ship', 'Learn']);

    // Four decisions; Ship's is drawn once per branch.
    await expect(
      stages.filter((stage) => within(stage).queryAllByText('Human').length > 0),
    ).toHaveLength(4);
    await expect(within(stages[6]).getAllByText('Human')).toHaveLength(2);
    await expect(canvas.getByText('the next change starts with better rules')).toBeVisible();

    const solo = within(stages[0]).getByText('Solo').getBoundingClientRect();
    const team = within(stages[0]).getByText('In a team').getBoundingClientRect();
    await expect(solo.top).toBe(team.top);
    await expect(solo.right).toBeLessThan(team.left);

    await showStamps(canvasElement);
  },
};

const getTop = (element: Element): number => element.getBoundingClientRect().top;

const openStage = async (stage: HTMLElement, name: string): Promise<void> =>
  userEvent.click(within(stage).getByText(name, { selector: 'summary *' }));

// Ends with Plan open, as on the artboard.
export const Open: Story = {
  decorators: [renderInBox('w-328')],
  play: async ({ canvasElement }) => {
    const [start, plan] = getStages(canvasElement);
    const startWhat = within(start).getByText('Solo:');
    const planWhy = within(plan).getByText('A wrong assumption costs least before there is code.');
    const planNumber = within(plan).getByText('2');
    const numberOffset = getTop(planNumber) - getTop(plan);
    await expect(planWhy).not.toBeVisible();

    await openStage(start, 'Start');
    await expect(startWhat).toBeVisible();

    await openStage(plan, 'Plan');
    await expect(planWhy).toBeVisible();
    // Closing Start here would move the tapped row away.
    await expect(startWhat).toBeVisible();
    await expect(getTop(planNumber) - getTop(plan)).toBe(numberOffset);
    await expect(within(plan).getByRole('link', { name: 'docs/adr on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/blob/master/docs/adr',
    );
    await showStamps(canvasElement);
  },
};

export const OpenPhone: Story = {
  decorators: [renderInBox('w-87.5')],
  play: async ({ canvasElement }) => {
    const [, plan] = getStages(canvasElement);
    await openStage(plan, 'Plan');
    await showStamps(canvasElement);
  },
};

const { title, cases, note } = workflow.loop.overLimit;

export const OverLimit: Story = {
  decorators: [renderInBox('w-328')],
  play: async ({ canvas, canvasElement }) => {
    const slice = getStages(canvasElement)[2];
    await openStage(slice, 'Slice');

    const heading = within(slice).getByRole('heading', { level: 4, name: title });
    await expect(heading).toBeVisible();
    await expect(within(slice).getByText(note)).toBeVisible();
    // Only Slice has the list.
    await expect(canvas.getAllByText(title)).toHaveLength(1);

    const rows = within(slice).getAllByRole('listitem');
    await expect(rows.map((row) => within(row).queryByRole('link')?.getAttribute('href'))).toEqual(
      cases.map(({ pr }) =>
        pr ? `https://github.com/giannis-vasilopoulos/portfolio-app-nextjs/pull/${pr}` : undefined,
      ),
    );
    await expect(rows.map(({ textContent }) => textContent)).toEqual(
      cases.map(({ label, pr }) => `${label}${pr ? `Pull request #${pr}` : ''}`),
    );

    // Beside the reason, not under it.
    const why = within(slice).getByText('A small change is one a person can really read.');
    await expect(why.getBoundingClientRect().right).toBeLessThan(
      heading.getBoundingClientRect().left,
    );
    await showStamps(canvasElement);
  },
};

export const OverLimitPhone: Story = {
  decorators: [renderInBox('w-87.5')],
  play: async ({ canvasElement }) => {
    const slice = getStages(canvasElement)[2];
    await openStage(slice, 'Slice');

    const file = within(slice).getByRole('link', { name: /on GitHub$/ });
    await expect(getTop(within(slice).getByText(title))).toBeGreaterThan(
      file.getBoundingClientRect().bottom,
    );
    await showStamps(canvasElement);
  },
};

// The artboard's phone width, for /visual-qa.
export const Phone: Story = {
  decorators: [renderInBox('w-87.5')],
  play: ({ canvasElement }) => showStamps(canvasElement),
};

export const Narrow: Story = {
  decorators: [renderInBox('w-70')],
  play: async ({ canvas, canvasElement }) => {
    const [start, , slice] = getStages(canvasElement);
    const solo = within(start).getByText('Solo').getBoundingClientRect();
    const team = within(start).getByText('In a team').getBoundingClientRect();
    await expect(team.top).toBeGreaterThan(solo.bottom);

    await openStage(slice, 'Slice');
    await showStamps(canvasElement);
    const figure = canvas.getByRole('figure');
    const links = within(slice).getAllByRole('link');
    await expect(links.filter((link) => !isInside(link, figure))).toEqual([]);

    await expect(getStamps(canvasElement).filter((stamp) => !isInside(stamp, figure))).toEqual([]);
  },
};

// Tablet: the narrowest box that still gets the drawing, where the text wraps most.
export const NarrowestDrawing: Story = {
  decorators: [renderInBox('w-224')],
  play: async ({ canvasElement }) => {
    await showStamps(canvasElement);
    await expect(getStamps(canvasElement).filter(isOutsideItsStage)).toEqual([]);
  },
};

export const ReducedMotion: Story = {
  ...Default,
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const moving = [...canvasElement.querySelectorAll('.gv-reveal, .gv-spine')].filter(
      (element) => getComputedStyle(element).animationName !== 'none',
    );
    await expect(moving).toHaveLength(0);
  },
};
