import type { JSX } from 'react';
import Link from 'next/link';
import { SiteHeaderNav } from 'components/layout/SiteHeaderNav';

export const SiteHeader = (): JSX.Element => (
  <>
    <a
      href="#main"
      className="-top-20 left-3 rounded-lg bg-fg px-4 py-3 text-bg focus:top-3 fixed z-(--z-toast)"
    >
      Skip to content
    </a>
    {/* --header-h feeds the gv-condense keyframes in design-system.css */}
    <header className="gv-header-condense top-0 gap-6 px-5 md:px-16 bg-header-bg md:[--header-h:var(--header-height)] sticky z-(--header-z) flex h-(--header-h) items-center justify-between border-b border-transparent [--header-h:3.75rem]">
      <Link
        href="/"
        className="min-h-11 gap-2 text-fg flex items-center"
      >
        <span className="font-display text-xl font-extrabold md:text-[1.375rem] tracking-[-0.04em]">
          G.V.
        </span>
        <span className="sr-only">home</span>
        <span
          aria-hidden="true"
          className="font-mono text-mono-sm font-normal text-fg-muted md:inline hidden italic"
        >
          rev. 4
        </span>
      </Link>
      <SiteHeaderNav />
    </header>
  </>
);
