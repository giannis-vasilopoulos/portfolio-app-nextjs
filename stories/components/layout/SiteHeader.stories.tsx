import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { SiteHeader } from 'components/layout/site-header/SiteHeader';

const meta = {
  title: 'Components/Layout/SiteHeader',
  component: SiteHeader,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/' } },
  },
  args: { cv: { updated: '2026-12-07', size: '169 KB' } },
  decorators: [
    (Story) => (
      <>
        <Story />
        <main
          id="main"
          className="h-[200vh] p-5"
        >
          Scroll to condense the header.
        </main>
      </>
    ),
  ],
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Primary' });
    await expect(canvas.getByRole('banner')).toContainElement(nav);
    await expect(canvas.getByRole('link', { name: 'G.V. home' })).toHaveAttribute('href', '/');
    await expect(canvas.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      '/#contact',
    );
    const source = canvas.getByRole('link', { name: 'Source on GitHub' });
    await expect(source).toHaveAttribute(
      'href',
      'https://github.com/giannis-vasilopoulos/portfolio-app-nextjs',
    );
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(
      canvas.getByRole('button', { name: 'CV (PDF), updated December 2026' }),
    ).toHaveAttribute('aria-haspopup', 'menu');
    await expect(canvas.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
  },
};

export const OnAbout: Story = {
  parameters: { nextjs: { navigation: { pathname: '/about' } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(canvas.getByRole('link', { name: 'Contact' })).not.toHaveAttribute('aria-current');
  },
};

export const SkipLink: Story = {
  play: async ({ canvas }) => {
    const skipLink = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skipLink.getBoundingClientRect().bottom).toBeLessThan(0);
    await userEvent.tab();
    await expect(skipLink).toHaveFocus();
    await expect(skipLink).toHaveAttribute('href', '#main');
    await expect(skipLink.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  },
};

export const Condensed: Story = {
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    const mainTop = main.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, 200);
    await waitFor(() => expect(canvas.getByRole('banner').offsetHeight).toBe(56));
    await expect(main.getBoundingClientRect().top + window.scrollY).toBe(mainTop);
    window.scrollTo(0, 0);
  },
};
