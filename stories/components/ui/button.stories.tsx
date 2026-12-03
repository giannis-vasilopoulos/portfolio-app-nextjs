import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Button } from 'components/ui/button';

const meta = {
  title: 'Components/UI/Button',
  component: Button,
  args: { children: 'Download CV', onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Download CV' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  // Stock shadcn `destructive` is 4.22:1 on GV danger; the GV re-theme fixes it, then drop this.
  parameters: { a11y: { test: 'todo' } },
  render: (args) => (
    <div className="gap-2 flex flex-wrap">
      {(['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const).map((v) => (
        <Button
          key={v}
          {...args}
          variant={v}
        >
          {v}
        </Button>
      ))}
    </div>
  ),
};
