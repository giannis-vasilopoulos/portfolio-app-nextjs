import type { JSX } from 'react';
import Link from 'next/link';
import { SiteHeaderNav } from './SiteHeaderNav';

export const SiteHeader = (): JSX.Element => (
  <>
    <a
      href="#main"
      className="fixed -top-20 left-3 z-(--z-toast) rounded-lg bg-fg px-4 py-3 text-bg focus:top-3"
    >
      Skip to content
    </a>
    {/* --header-h feeds the gv-condense keyframes in design-system.css */}
    <header className="gv-header-condense sticky top-0 z-(--header-z) flex h-(--header-h) items-center justify-between gap-6 border-b border-transparent bg-header-bg px-5 [--header-h:3.75rem] md:px-16 md:[--header-h:var(--header-height)]">
      <Link
        href="/"
        className="flex min-h-11 items-center gap-2 text-fg"
      >
        <span className="font-display text-xl font-extrabold tracking-[-0.04em] md:text-[1.375rem]">
          G.V.
        </span>
        <span className="sr-only">home</span>
        <span
          aria-hidden="true"
          className="hidden font-mono text-mono-sm font-normal text-fg-muted italic md:inline"
        >
          rev. 4
        </span>
      </Link>
      <SiteHeaderNav />
    </header>
  </>
);
