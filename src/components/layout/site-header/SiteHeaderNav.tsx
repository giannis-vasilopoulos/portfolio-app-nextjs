'use client';

import type { JSX } from 'react';
import { usePathname } from 'next/navigation';
import { SiteLink } from 'components/layout/site-link/SiteLink';

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
] as const;

export const SiteHeaderNav = (): JSX.Element => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="flex gap-6 narrow:gap-3"
    >
      {LINKS.map(({ href, label }) => (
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
