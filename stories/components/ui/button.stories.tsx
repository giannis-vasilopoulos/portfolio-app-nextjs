import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Button } from 'components/ui/button';

// VariantProps types these as `… | null`, which docgen shows as an object control.
const variants = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const;
const sizes = ['default', 'sm', 'lg', 'icon', 'icon-sm', 'icon-lg'] as const;

const meta = {
  title: 'Components/UI/Button',
  component: Button,
  args: { children: 'Download CV', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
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
  render: (args) => (
    <div className="gap-2 flex flex-wrap">
      {variants.map((v) => (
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

export const Sizes: Story = {
  render: (args) => (
    <div className="gap-2 flex flex-wrap items-center">
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <Button
          key={size}
          {...args}
          size={size}
        >
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Download CV' });
    await expect(button).toBeDisabled();
    // GV: disabled is never colour-only.
    await expect(getComputedStyle(button).borderTopStyle).toBe('dashed');
  },
};
