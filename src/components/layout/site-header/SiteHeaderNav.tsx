'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
] as const;

export const SiteHeaderNav = (): JSX.Element => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="gap-6 flex"
    >
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? 'page' : undefined}
          className="min-h-11 text-label text-fg decoration-brand-ink flex items-center decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};
