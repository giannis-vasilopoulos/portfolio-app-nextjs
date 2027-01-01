import type { JSX, ReactNode } from 'react';
import type { CaseStudy } from 'content-collections';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { buildSpecRows } from 'lib/content/case-study-spec';
import { formatSectionNumber } from 'lib/section-timeline';
import { SpecSheet } from './SpecSheet';

interface CaseStudyHeaderProps {
  readonly caseStudy: Pick<
    CaseStudy,
    'slug' | 'title' | 'fig' | 'year' | 'deck' | 'tldr' | 'role' | 'team' | 'timeline' | 'tech'
  >;
  readonly figure?: ReactNode;
}

export const CaseStudyHeader = ({ caseStudy, figure }: CaseStudyHeaderProps): JSX.Element => {
  const { slug, title, fig, year, deck } = caseStudy;

  return (
    <header className="flex flex-col gap-4 px-5 pt-6 pb-10 md:gap-6 md:px-16 md:pt-10 md:pb-20">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 font-mono text-mono-sm font-normal text-fg-muted">
          <li>
            <SiteLink
              href="/#work"
              className="inline-flex min-h-11 items-center underline"
            >
              work
            </SiteLink>
          </li>
          <li
            aria-current="page"
            className="text-fg"
          >
            <span
              aria-hidden="true"
              className="mr-2 text-fg-muted"
            >
              /
            </span>
            {slug}
          </li>
        </ol>
      </nav>
      {/* Phones show the figure before the sheet, and so does the source order; from `lg` the sheet sits beside the title. */}
      <div className="grid items-start gap-x-6 gap-y-4 md:gap-y-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 md:gap-5 lg:col-span-7">
          <p className="font-mono text-mono text-fg-muted">
            Case study · fig. {formatSectionNumber(fig)} · {year}
          </p>
          <h1 className="font-display text-display-lg text-balance">{title}</h1>
          <p className="max-w-prose text-body-lg text-pretty text-fg-muted">{deck}</p>
        </div>
        {figure && <div className="min-w-0 lg:col-span-full lg:row-start-2">{figure}</div>}
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <SpecSheet rows={buildSpecRows(caseStudy)} />
        </div>
      </div>
    </header>
  );
};
