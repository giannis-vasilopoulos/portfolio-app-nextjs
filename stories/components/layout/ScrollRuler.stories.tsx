import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { ScrollRuler } from 'components/layout/scroll-ruler/ScrollRuler';
import { Section } from 'components/layout/section/Section';
import { SiteHeader } from 'components/layout/site-header/SiteHeader';
import { getSectionTimelineStyle, sectionTimelineClass } from 'lib/section-timeline';

const CV = { updated: '2026-12-07', size: '169 KB' };

const meta = {
  title: 'Components/Layout/ScrollRuler',
  component: ScrollRuler,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
  },
  args: {
    sections: [0, 1, 2],
    children: (
      <>
        <section
          aria-label="Hero"
          style={getSectionTimelineStyle(0)}
          className={`h-[80vh] p-16 ${sectionTimelineClass}`}
        >
          Hero
        </section>
        {[1, 2].map((number) => (
          <Section
            key={number}
            id={`section-${number}`}
            number={number}
            title={`Section ${number}`}
            // Axe would read a heading mid-reveal; this story is about the ruler.
            shouldReveal={false}
          >
            <div className="h-[80vh]" />
          </Section>
        ))}
      </>
    ),
  },
  decorators: [
    (Story) => (
      <>
        <SiteHeader cv={CV} />
        <main id="main">
          <Story />
        </main>
      </>
    ),
  ],
} satisfies Meta<typeof ScrollRuler>;

export default meta;
type Story = StoryObj<typeof meta>;

const getRuler = (canvasElement: HTMLElement): HTMLElement =>
  canvasElement.querySelector<HTMLElement>('.gv-ruler')!;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const ruler = getRuler(canvasElement);
    await expect(ruler).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(ruler.querySelector('.gv-ruler-fill')!).animationName).toBe(
      'gv-ruler',
    );
    await expect(getComputedStyle(ruler.querySelector('.gv-ruler-mark')!).animationTimeline).toBe(
      '--s00',
    );
    // Labels sit below the fill, which would otherwise strike them through.
    const label = ruler.querySelector('.gv-ruler-mark + span')!.getBoundingClientRect();
    const fill = ruler.querySelector('.gv-ruler-fill')!.getBoundingClientRect();
    await expect(label.top).toBeGreaterThanOrEqual(fill.bottom);
    await expect(label.bottom).toBeLessThanOrEqual(ruler.getBoundingClientRect().bottom);
    // The client moves §01 off the server's even spread, to where its section lights.
    const secondMark = ruler.querySelectorAll<HTMLElement>('span:has(> .gv-ruler-mark)')[1];
    await waitFor(() => expect(secondMark.style.getPropertyValue('--mark-at')).not.toBe('34%'));
    window.scrollTo(0, 600);
    // Glued to the condensed header: no gap for content to show through.
    await waitFor(() =>
      expect(ruler.getBoundingClientRect().top).toBe(
        canvasElement.querySelector('.gv-header-condense')!.getBoundingClientRect().bottom,
      ),
    );
    window.scrollTo(0, 0);
  },
};

export const ReducedMotion: Story = {
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const ruler = getRuler(canvasElement);
    // Sheet 9: ticks only, no fill; the marks stay lit.
    await expect(getComputedStyle(ruler.querySelector('.gv-ruler-fill')!).visibility).toBe(
      'hidden',
    );
    await expect(getComputedStyle(ruler.querySelector('.gv-ruler-mark')!).opacity).toBe('1');
  },
};
