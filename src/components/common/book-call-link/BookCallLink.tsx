import type { JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'lib/cn';

interface BookCallLinkProps {
  readonly href: string;
  readonly className?: string;
}

export const BookCallLink = ({ href, className }: BookCallLinkProps): JSX.Element => (
  <a
    href={href}
    // cn drops the base border-transparent, which the outline border would otherwise lose to.
    className={cn(buttonVariants({ variant: 'outline' }), className)}
  >
    Book a call
    <Icon>
      <rect
        x="4"
        y="5"
        width="16"
        height="15"
        rx="1"
      />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </Icon>
  </a>
);
