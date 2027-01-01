import type { JSX, ReactNode } from 'react';
import Link from 'next/link';
import { LearnMoreArrow } from 'components/common/learn-more-arrow/LearnMoreArrow';
import { getCaseStudyPath } from 'lib/content/case-study-path';
import { formatSectionNumber } from 'lib/section-timeline';
import type { ProjectCardStudy } from './project-card.types';

interface ProjectCardProps {
  readonly caseStudy: ProjectCardStudy;
  readonly thumbnail?: ReactNode;
}

export const ProjectCard = ({ caseStudy, thumbnail }: ProjectCardProps): JSX.Element => {
  const { slug, title, fig, year, role, outcome, tech } = caseStudy;

  return (
    <article className="group @container relative gv-arrow rounded-xl border border-border bg-surface p-4 shadow-xs outline-offset-2 outline-ring hover:shadow-md has-focus-visible:outline-2 md:p-6 motion-ok:transition-shadow">
      <span
        aria-hidden="true"
        className="absolute -top-2.25 right-7 h-4.5 w-15 rotate-(--rotate-annotation) bg-(--card-tape) group-hover:-translate-y-px"
      />
      <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-center @3xl:gap-8">
        {thumbnail && (
          <div className="rounded-md border border-border bg-bg p-3 @3xl:w-1/2 @3xl:p-5">
            {thumbnail}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="font-mono text-mono-sm font-normal text-fg-muted">
            fig. {formatSectionNumber(fig)} · {year}
            {role && ` · ${role}`}
          </p>
          <h3 className="font-display text-heading-md text-balance">
            {/* The link covers the whole card. */}
            <Link
              href={getCaseStudyPath(slug)}
              className="outline-none after:absolute after:inset-0"
            >
              {title}
            </Link>
          </h3>
          <p className="text-body text-pretty text-fg-muted">{outcome}</p>
          <ul
            aria-label="Stack"
            className="flex flex-wrap gap-1.5"
          >
            {tech.map((name) => (
              <li
                key={name}
                className="inline-flex h-(--badge-height) items-center rounded-sm border border-border px-2 font-mono text-mono-sm font-normal text-fg-muted"
              >
                {name}
              </li>
            ))}
          </ul>
          <p
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 text-body-sm font-medium text-brand-ink"
          >
            Read case study
            <LearnMoreArrow />
          </p>
        </div>
      </div>
    </article>
  );
};
