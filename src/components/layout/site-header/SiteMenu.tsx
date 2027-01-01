'use client';

import { useCallback, useEffect, useState, type JSX } from 'react';
import { Popover } from '@base-ui/react/popover';
import { usePathname } from 'next/navigation';
import { Icon } from 'components/common/icon/Icon';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { buttonVariants } from 'components/ui/button';
import { popupClasses } from 'components/ui/dropdown-menu';
import { cn } from 'lib/cn';
import { REPO_URL } from 'lib/repo-url';
import { GitHubIcon } from './GitHubIcon';
import { NAV_LINKS } from './site-header.constants';

// 8px to the header's edge, the 11px scroll ruler under it, then the canvas's 8px gap.
const SIDE_OFFSET = 27;
const rowClasses =
  'flex min-h-11 items-center justify-between gap-6 rounded-md px-3 text-body font-medium hover:bg-accent';

// The header's links on phones: a popover, not a menu, so they stay plain links.
export const SiteMenu = (): JSX.Element => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const handleClose = useCallback(() => setIsOpen(false), []);

  // Back changes the page under an open menu.
  useEffect(() => {
    window.addEventListener('popstate', handleClose);
    return () => window.removeEventListener('popstate', handleClose);
  }, [handleClose]);

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <Popover.Trigger
        aria-label="Menu"
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
          'md:hidden [&_svg]:size-5',
        )}
      >
        <Icon>
          <path d={isOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h11'} />
        </Icon>
      </Popover.Trigger>
      <Popover.Portal className="md:hidden">
        {/* Under the header, so its button stays bright. */}
        <Popover.Backdrop className="fixed inset-0 z-[calc(var(--header-z)-1)] bg-overlay data-ending-style:opacity-0 data-starting-style:opacity-0 motion-ok:transition-opacity motion-ok:duration-(--duration-base)" />
        <Popover.Positioner
          align="end"
          positionMethod="fixed"
          sideOffset={SIDE_OFFSET}
          collisionPadding={8}
          className="z-(--z-dropdown) w-(--available-width) max-w-sm"
        >
          <Popover.Popup
            aria-label="Menu"
            className={cn(popupClasses, 'rounded-xl p-1.5')}
          >
            <nav
              aria-label="Primary"
              className="flex flex-col gap-0.5"
            >
              {NAV_LINKS.map(({ href, label }) => {
                const isCurrent = pathname === href;

                return (
                  <SiteLink
                    key={href}
                    href={href}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={handleClose}
                    className={rowClasses}
                  >
                    {label}
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="font-mono text-mono-xs text-fg-muted"
                      >
                        current
                      </span>
                    )}
                  </SiteLink>
                );
              })}
            </nav>
            <div className="mt-1.5 border-t border-dashed border-border pt-1.5">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClose}
                className={rowClasses}
              >
                Source on GitHub
                <GitHubIcon />
              </a>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
