'use client';

import { useCallback, type ComponentProps, type JSX } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { flushSync } from 'react-dom';
import { useAgentView } from 'lib/agent/use-agent-view';

type LinkProps = ComponentProps<typeof Link>;

interface SiteLinkProps extends Omit<LinkProps, 'href' | 'onNavigate'> {
  readonly href: string;
}

// Always lands on the human page: the site chrome stays up in Agent View.
export const SiteLink = ({ href, ...props }: SiteLinkProps): JSX.Element => {
  const router = useRouter();
  const currentPath = usePathname();
  const { showHumanView } = useAgentView();

  const handleNavigate = useCallback<NonNullable<LinkProps['onNavigate']>>(
    (event) => {
      // Flushed, so the target is visible before anything scrolls to it.
      flushSync(showHumanView);
      const { pathname, search, hash } = window.location;
      const target = new URL(href, window.location.href);

      if (!target.hash || target.pathname !== pathname) return;

      // Next scrolls to a hash on the same page only when the hash is all that changes.
      event.preventDefault();

      if (target.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      else router.push(`${pathname}${search}${target.hash}`);
    },
    [href, router, showHumanView],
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
