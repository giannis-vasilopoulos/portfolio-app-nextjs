import type { ComponentProps, JSX } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { Icon } from 'components/common/icon/Icon';
import { buttonVariants } from 'components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from 'components/ui/dropdown-menu';
import { cn } from 'lib/cn';

const CV_HREF = '/cv.pdf';

type CvMenuProps = Readonly<
  Pick<ComponentProps<'button'>, 'aria-label' | 'children' | 'className'> &
    Pick<VariantProps<typeof buttonVariants>, 'size'> &
    Pick<ComponentProps<typeof DropdownMenuContent>, 'align'>
>;

export const CvMenu = ({
  size,
  align,
  className,
  children = 'Download CV (PDF)',
  ...props
}: CvMenuProps): JSX.Element => (
  // Not modal: a scroll lock would fight the header's scroll-driven condense.
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger
      className={cn(buttonVariants({ variant: 'outline', size }), className)}
      {...props}
    >
      {children}
      <Icon>
        <path d="M6 9l6 6 6-6" />
      </Icon>
    </DropdownMenuTrigger>
    <DropdownMenuContent align={align}>
      <DropdownMenuLinkItem
        href={CV_HREF}
        target="_blank"
      >
        Open in new tab
        <Icon>
          <path d="M7 17L17 7M8 7h9v9" />
        </Icon>
      </DropdownMenuLinkItem>
      <DropdownMenuLinkItem
        href={CV_HREF}
        download="Giannis-Vasilopoulos-CV.pdf"
      >
        Download PDF
        <Icon>
          <path d="M12 4v13M6 11l6 6 6-6M5 20h14" />
        </Icon>
      </DropdownMenuLinkItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
