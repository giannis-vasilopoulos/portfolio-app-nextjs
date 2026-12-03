import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const buttonVariants = cva(
  // GV: focus ring from the base :focus-visible rule; disabled = dashed border, not opacity.
  // data-disabled: variants, not gv-disabled: that utility loses to the variant bg/border classes.
  "group/button text-body-sm aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4 inline-flex shrink-0 items-center justify-center rounded-(--button-radius) border border-transparent bg-clip-padding font-(--button-font-weight) whitespace-nowrap transition-all select-none active:not-aria-[haspopup]:translate-y-px aria-invalid:ring-3 data-disabled:cursor-not-allowed data-disabled:border-dashed data-disabled:border-(--button-disabled-border) data-disabled:bg-(--button-disabled-bg) data-disabled:text-(--button-disabled-fg) [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          'bg-(--button-primary-bg) text-(--button-primary-fg) hover:bg-(--button-primary-bg-hover)',
        // GV "Secondary": transparent with a 1.5px fg border.
        outline:
          'border-(length:--button-secondary-border-width) border-(--button-secondary-border) bg-(--button-secondary-bg) text-(--button-secondary-fg) hover:bg-(--button-secondary-bg-hover) aria-expanded:bg-(--button-secondary-bg-hover)',
        secondary:
          'bg-secondary text-secondary-foreground aria-expanded:bg-secondary aria-expanded:text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
        ghost:
          'text-(--button-ghost-fg) hover:bg-(--button-ghost-bg-hover) aria-expanded:bg-(--button-ghost-bg-hover)',
        // GV "Danger": solid fill; shadcn's 10% tint fails 4.5:1.
        destructive:
          'bg-(--button-danger-bg) text-(--button-danger-fg) hover:bg-[color-mix(in_oklch,var(--button-danger-bg),var(--color-fg)_12%)]',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      // GV: 44/48/52px, min hit target 44px, so shadcn's xs sizes are gone.
      size: {
        default:
          'gap-1.5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 h-(--button-height-md) px-(--button-padding-x)',
        sm: 'gap-1 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 h-(--button-height-sm)',
        lg: 'gap-2 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 h-(--button-height-lg) px-(--button-padding-x)',
        icon: 'size-(--button-height-md)',
        'icon-sm': 'size-(--button-height-sm)',
        'icon-lg': 'size-(--button-height-lg)',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button };
