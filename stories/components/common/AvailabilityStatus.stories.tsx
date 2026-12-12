import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { AvailabilityStatus } from 'components/common/availability-status/AvailabilityStatus';

const meta = {
  title: 'Components/Common/AvailabilityStatus',
  component: AvailabilityStatus,
  args: { roleType: 'Staff Frontend', location: 'Remote', from: 'March 2027' },
} satisfies Meta<typeof AvailabilityStatus>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('Available · Staff Frontend roles from March 2027'),
    ).toBeVisible();
    await expect(canvas.getByText('· Remote')).toBeVisible();
  },
};
