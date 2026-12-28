'use client';

import type { JSX } from 'react';
import { usePathname } from 'next/navigation';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { NAV_LINKS } from './site-header.constants';

export const SiteHeaderNav = (): JSX.Element => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="flex gap-6 max-md:hidden"
    >
      {NAV_LINKS.map(({ href, label }) => (
        <SiteLink
          key={href}
          href={href}
          aria-current={pathname === href ? 'page' : undefined}
          className="flex min-h-11 items-center text-label text-fg decoration-brand-ink decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
        >
          {label}
        </SiteLink>
      ))}
    </nav>
  );
};
