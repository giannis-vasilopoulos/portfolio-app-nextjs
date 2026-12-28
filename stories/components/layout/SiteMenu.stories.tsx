import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { SiteMenu } from 'components/layout/site-header/SiteMenu';

const meta = {
  title: 'Components/Layout/SiteMenu',
  component: SiteMenu,
  globals: { viewport: { value: 'phone' } },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/about' } },
    // Base UI's focus guards are focusable on purpose: they hand focus on as soon as they get it.
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
  },
} satisfies Meta<typeof SiteMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Menu' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    const popup = await screen.findByRole('dialog', { name: 'Menu' });
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe('1'));
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const nav = within(screen.getByRole('navigation', { name: 'Primary' }));
    const about = nav.getByRole('link', { name: 'About' });
    await expect(about).toHaveAttribute('aria-current', 'page');
    await expect(about).toHaveTextContent('current');
    await expect(about.offsetHeight).toBeGreaterThanOrEqual(44);
    const contact = nav.getByRole('link', { name: 'Contact' });
    await expect(contact).toHaveAttribute('href', '/#contact');
    await expect(contact).not.toHaveAttribute('aria-current');

    const source = screen.getByRole('link', { name: 'Source on GitHub' });
    await expect(source).toHaveAttribute(
      'href',
      'https://github.com/giannis-vasilopoulos/portfolio-app-nextjs',
    );
    await expect(source).toHaveAttribute('target', '_blank');
  },
};

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('link', { name: 'About' })).toHaveFocus());
    await userEvent.tab();
    await expect(screen.getByRole('link', { name: 'Contact' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('button', { name: 'Menu' })).toHaveFocus();
  },
};
