import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { CvMenu } from 'components/common/cv-menu/CvMenu';

const meta = {
  title: 'Components/Common/CvMenu',
  component: CvMenu,
  // Base UI's focus guards are focusable on purpose: they hand focus on as soon as they get it.
  parameters: { a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } } },
} satisfies Meta<typeof CvMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Download CV (PDF)' }));
    const menu = await screen.findByRole('menu', { name: 'Download CV (PDF)' });
    await waitFor(() => expect(getComputedStyle(menu).opacity).toBe('1'));
    const open = screen.getByRole('menuitem', { name: 'Open in new tab' });
    await expect(open).toHaveAttribute('href', '/cv.pdf');
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).not.toHaveAttribute('download');
    const download = screen.getByRole('menuitem', { name: 'Download PDF' });
    await expect(download).toHaveAttribute('href', '/cv.pdf');
    await expect(download).toHaveAttribute('download', 'Giannis-Vasilopoulos-CV.pdf');
  },
};

export const Compact: Story = {
  args: {
    size: 'sm',
    className: 'px-3',
    'aria-label': 'CV (PDF), updated December 2026',
    children: 'CV',
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'CV (PDF), updated December 2026' });
    await expect(trigger).toHaveTextContent(/^CV$/);
    await expect(trigger.offsetHeight).toBeGreaterThanOrEqual(44);
  },
};
