import type { JSX, ReactNode } from 'react';
import { cn } from 'lib/cn';
import {
  formatSectionNumber,
  getSectionTimelineStyle,
  sectionTimelineClass,
} from 'lib/section-timeline';

interface SectionProps {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly titleClassName?: string;
  readonly lede?: ReactNode;
  readonly action?: ReactNode;
  readonly shouldReveal?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

export const Section = ({
  id,
  number,
  title,
  titleClassName,
  lede,
  action,
  shouldReveal = true,
  className,
  children,
}: SectionProps): JSX.Element => (
  <section
    aria-labelledby={id}
    style={getSectionTimelineStyle(number)}
    className={cn(
      'flex flex-col gap-8 px-5 py-14 md:px-16 md:py-24',
      sectionTimelineClass,
      // Scroll-driven reveal (canvas note hm1): the final state is the default; .gv-reveal animates it when motion is allowed.
      shouldReveal && 'gv-reveal',
      className,
    )}
  >
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-mono text-fg-muted">§ {formatSectionNumber(number)}</p>
        <h2
          id={id}
          // A link to the section stops clear of the sticky header and the § kicker.
          className={cn(
            'scroll-mt-[calc(var(--header-height)+2.5rem)] font-display text-heading-lg text-balance',
            titleClassName,
          )}
        >
          {title}
        </h2>
        {lede && <p className="max-w-prose text-body-lg text-fg-muted">{lede}</p>}
      </div>
      {action}
    </header>
    {children}
  </section>
);
