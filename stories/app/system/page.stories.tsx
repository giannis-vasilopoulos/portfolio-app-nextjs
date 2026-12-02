import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SystemPage from '../../../app/system/page';

const meta = {
  title: 'Pages/System',
  component: SystemPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SystemPage>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
