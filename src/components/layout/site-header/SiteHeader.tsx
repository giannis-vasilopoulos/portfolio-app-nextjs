import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import Link from 'next/link';
import { CvDownload } from 'components/common/cv-download/CvDownload';
import { formatMonth } from 'lib/content/format-month';
import { SiteHeaderNav } from './SiteHeaderNav';

type SiteHeaderProps = Readonly<Pick<Profile, 'cv'>>;

export const SiteHeader = ({ cv }: SiteHeaderProps): JSX.Element => (
  <>
    <a
      href="#main"
      className="fixed -top-20 left-3 z-(--z-toast) rounded-lg bg-fg px-4 py-3 text-bg focus:top-3"
    >
      Skip to content
    </a>
    <header className="gv-header-condense sticky top-0 z-(--header-z) flex h-(--header-h) items-center justify-between gap-6 border-b border-transparent bg-header-bg px-5 md:px-16">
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
      <CvDownload
        size="sm"
        aria-label={`Download CV (PDF), updated ${formatMonth(cv.updated)}`}
        className="px-2 md:px-3"
      >
        CV
      </CvDownload>
    </header>
  </>
);
