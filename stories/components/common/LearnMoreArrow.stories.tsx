import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LearnMoreArrow } from 'components/common/learn-more-arrow/LearnMoreArrow';

const meta = {
  title: 'Components/Common/LearnMoreArrow',
  component: LearnMoreArrow,
  decorators: [
    (Story) => (
      <a
        href="#more"
        className="inline-flex gv-arrow items-center gap-1.5 text-brand-ink underline"
      >
        Learn more
        <Story />
      </a>
    ),
  ],
} satisfies Meta<typeof LearnMoreArrow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
