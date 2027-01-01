import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { HeroSection } from 'components/home/hero-section/HeroSection';

const meta = {
  title: 'Components/Home/HeroSection',
  component: HeroSection,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
  args: {
    name: 'Giannis Vasilopoulos',
    role: 'Lead Frontend Engineer · Frontend Architecture',
    since: '2016-07',
    headline:
      'Lead Frontend Engineer focused on frontend architecture, building fast, accessible, AI-native products.',
    headlineHighlight: 'AI-native',
    availability: { roleType: 'Staff Frontend', location: 'Remote', from: 'March 2027' },
    cv: { updated: '2026-12-07', size: '169 KB' },
    toolNames: ['get_profile', 'get_experience', 'get_cv', 'list_case_studies'],
  },
} satisfies Meta<typeof HeroSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const getLogLines = (canvasElement: HTMLElement): readonly HTMLElement[] => [
  ...canvasElement.querySelectorAll<HTMLElement>('.log-line'),
];

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'Giannis Vasilopoulos' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Giannis Vasilopoulos',
    );
    await expect(
      canvas.getByText('Fig. 0 — Lead Frontend Engineer · Frontend Architecture · since 2016'),
    ).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    await expect(canvas.getByRole('button', { name: 'Download CV (PDF)' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
    await expect(canvas.getByText('CV updated December 2026')).toBeVisible();
    await expect(canvas.getByText(/^Available ·/)).toBeVisible();
    await expect(canvas.getByText('AI-native')).toHaveClass('text-brand-ink');

    await expect(canvas.getByRole('figure')).toHaveTextContent('AGENT LOG · this site');
    const lines = getLogLines(canvasElement);
    await expect(lines).toHaveLength(2);
    await expect(lines[0]).toHaveTextContent('GET /llms.txt200');
    await expect(lines[1]).toHaveTextContent(
      'tools/list → get_profile · get_experience · get_cv · list_case_studiesok',
    );
    // Halfway through it is half typed: without an end keyframe the line pops in whole.
    const [typing] = lines[1].getAnimations();
    const { delay, duration } = typing.effect!.getTiming();
    typing.pause();
    typing.currentTime = delay! + Number(duration) / 2;
    await expect(getComputedStyle(lines[1]).clipPath).toMatch(
      /^inset\(0px (4|5)\d(\.\d+)?% 0px 0px\)$/,
    );
    // The last step already shows the whole line: iOS Safari doesn't repaint when it ends.
    typing.currentTime = delay! + Number(duration) * 0.995;
    await expect(getComputedStyle(lines[1]).clipPath).toMatch(/^inset\(0px( 0%? 0px 0px)?\)$/);
    // Axe would skip a line that isn't typed yet.
    lines.forEach((line) => line.getAnimations()[0].finish());
  },
};

export const WithoutAvailability: Story = {
  args: { availability: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/^Available ·/)).toBeNull();
  },
};

export const ReducedMotion: Story = {
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const clips = getLogLines(canvasElement).map((line) => getComputedStyle(line).clipPath);
    await expect(clips).toEqual(['none', 'none']);
  },
};
