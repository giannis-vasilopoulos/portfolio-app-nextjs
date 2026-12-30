'use client';

import { useCallback, type ComponentProps, type JSX } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { flushSync } from 'react-dom';
import { useAgentView } from 'lib/agent/use-agent-view';

type LinkProps = ComponentProps<typeof Link>;

interface SiteLinkProps extends Omit<LinkProps, 'href' | 'onNavigate'> {
  readonly href: string;
}

// Always lands on the human page: the site chrome stays up in Agent View.
export const SiteLink = ({ href, ...props }: SiteLinkProps): JSX.Element => {
  const currentPath = usePathname();
  const { isAgentView, showHumanView } = useAgentView();

  const handleNavigate = useCallback<NonNullable<LinkProps['onNavigate']>>(
    (event) => {
      // Flushed, so the target is visible before anything scrolls to it.
      flushSync(showHumanView);
      const { pathname, search, hash } = window.location;
      const target = new URL(href, window.location.href);

      if (target.pathname !== pathname) return;

      // Next would request the open page again, and scroll only when the hash changes.
      event.preventDefault();

      if (target.hash !== hash) {
        window.history.pushState(null, '', `${pathname}${search}${target.hash}`);
      }

      // Safari can stop a smooth scroll while the page settles after Agent View.
      const behavior = isAgentView ? 'instant' : 'auto';

      if (target.hash) document.getElementById(target.hash.slice(1))?.scrollIntoView({ behavior });
      else window.scrollTo({ top: 0, behavior });
    },
    [href, isAgentView, showHumanView],
  );

  const [path] = href.split(/[?#]/);
  // Next prefetches every visible link, even one to the page already open.
  const prefetch = path === currentPath ? false : 'auto';

  return (
    <Link
      {...props}
      href={href}
      prefetch={prefetch}
      onNavigate={handleNavigate}
    />
  );
};
