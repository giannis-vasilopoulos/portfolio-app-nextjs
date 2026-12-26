import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { Icon } from 'components/common/icon/Icon';

const meta = {
  title: 'Components/Common/Icon',
  component: Icon,
  args: { children: <path d="M5 12h14M13 6l6 6-6 6" /> },
} satisfies Meta<typeof Icon>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('svg');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon?.getBoundingClientRect()).toMatchObject({ width: 16, height: 16 });
  },
};
