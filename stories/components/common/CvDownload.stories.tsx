import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { CvDownload } from 'components/common/cv-download/CvDownload';

const meta = {
  title: 'Components/Common/CvDownload',
  component: CvDownload,
} satisfies Meta<typeof CvDownload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Download CV (PDF)' });
    await expect(link).toHaveAttribute('href', '/cv.pdf');
    await expect(link).toHaveAttribute('download', 'Giannis-Vasilopoulos-CV.pdf');
  },
};

export const Compact: Story = {
  args: {
    size: 'sm',
    className: 'px-3',
    'aria-label': 'Download CV (PDF), updated December 2026',
    children: 'CV',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Download CV (PDF), updated December 2026' });
    await expect(link).toHaveTextContent(/^CV$/);
    await expect(link.offsetHeight).toBeGreaterThanOrEqual(44);
  },
};
