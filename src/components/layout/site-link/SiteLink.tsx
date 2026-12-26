'use client';

import { useCallback, type ComponentProps, type JSX } from 'react';
import Link from 'next/link';
import { flushSync } from 'react-dom';
import { useAgentView } from 'lib/agent/use-agent-view';

type LinkProps = ComponentProps<typeof Link>;

interface SiteLinkProps extends Omit<LinkProps, 'href' | 'onNavigate'> {
  readonly href: string;
}

// For the site chrome, which stays up in Agent View: a link there always lands on the human page.
export const SiteLink = ({ href, ...props }: SiteLinkProps): JSX.Element => {
  const { showHumanView } = useAgentView();

  const handleNavigate = useCallback<NonNullable<LinkProps['onNavigate']>>(
    (event) => {
      // Flushed, so the target is visible before anything scrolls to it.
      flushSync(showHumanView);
      const { pathname, search, hash } = window.location;

      if (!hash || href !== `${pathname}${search}${hash}`) return;

      // Next doesn't scroll to a hash that is already in the URL.
      event.preventDefault();
      document.getElementById(hash.slice(1))?.scrollIntoView();
    },
    [href, showHumanView],
  );

  return (
    <Link
      {...props}
      href={href}
      onNavigate={handleNavigate}
    />
  );
};
