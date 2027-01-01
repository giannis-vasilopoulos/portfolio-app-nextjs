'use client';

import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { cn } from 'lib/cn';
import { Icon } from 'components/common/icon/Icon';

const itemClasses =
  'flex min-h-11 items-center justify-between gap-6 rounded-md px-3 text-label whitespace-nowrap select-none data-highlighted:bg-accent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

// Shared with the phone menu, a popover.
const popupClasses =
  'max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 motion-ok:transition-[opacity,scale] motion-ok:duration-(--duration-base) motion-ok:ease-emphasized motion-ok:data-ending-style:duration-(--duration-fast) motion-ok:data-ending-style:ease-exit';

// GV: only the parts in use, so shadcn's groups, submenus and checkbox items are gone.
function DropdownMenu(props: MenuPrimitive.Root.Props) {
  return (
    <MenuPrimitive.Root
      data-slot="dropdown-menu"
      {...props}
    />
  );
}

function DropdownMenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return (
    <MenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
}

function DropdownMenuContent({
  align = 'start',
  sideOffset = 4,
  className,
  ...props
}: MenuPrimitive.Popup.Props & Pick<MenuPrimitive.Positioner.Props, 'align' | 'sideOffset'>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-(--z-dropdown) outline-none"
        align={align}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(popupClasses, className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuLinkItem({ className, ...props }: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="dropdown-menu-link-item"
      closeOnClick
      className={cn(itemClasses, className)}
      {...props}
    />
  );
}

function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  );
}

function DropdownMenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      closeOnClick
      className={cn(itemClasses, 'cursor-pointer', className)}
      {...props}
    >
      <span className="flex items-center gap-2">{children}</span>
      <MenuPrimitive.RadioItemIndicator>
        <Icon>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </Icon>
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

export {
  popupClasses,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
};
