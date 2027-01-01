import type { JSX } from 'react';
import { cn } from 'lib/cn';

interface TimelineEntry {
  readonly from: string;
  readonly to?: string;
  readonly role: string;
  readonly company: string;
  readonly outcome: string;
  /** Dashes the line to the next entry, which sums up several jobs. */
  readonly isLineDashed?: boolean;
}

interface TimelineProps {
  readonly entries: readonly TimelineEntry[];
  readonly label?: string;
}

const getYear = (yearMonth: string): string => yearMonth.slice(0, 4);

export const Timeline = ({ entries, label = 'Experience' }: TimelineProps): JSX.Element => (
  <div className="@container">
    <ol
      aria-label={label}
      className="m-0 list-none p-0"
    >
      {entries.map(({ from, to, role, company, outcome, isLineDashed }) => (
        <li
          key={`${company}-${from}`}
          className="group grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 @md:grid-cols-[8.75rem_1.5rem_minmax(0,1fr)]"
        >
          <span className="col-start-2 font-mono text-mono text-fg-muted @md:col-start-1 @md:row-start-1">
            <time dateTime={from}>{getYear(from)}</time>
            {(!to || getYear(to) !== getYear(from)) && (
              <>–{to ? <time dateTime={to}>{getYear(to)}</time> : 'now'}</>
            )}
          </span>
          <span
            aria-hidden="true"
            className="relative col-start-1 row-span-2 row-start-1 flex justify-center @md:col-start-2 @md:row-span-1"
          >
            <span
              className={cn(
                'gv-spine absolute top-1 -bottom-1.5 border-l-[1.5px] border-line group-last:hidden',
                // Not border-dashed: iPhone WebKit paints only its first dash at 1.5px.
                isLineDashed && 'mask-[repeating-linear-gradient(black_0_3px,transparent_3px_6px)]',
              )}
            />
            <span
              className={cn(
                'relative mt-1 size-[11px] rounded-full border-[1.5px] border-line',
                to ? 'bg-bg' : 'bg-line',
              )}
            />
          </span>
          <div className="col-start-2 flex flex-col gap-1 pb-5 text-body-sm @md:col-start-3 @md:row-start-1">
            <span className="font-semibold">
              {role} · {company}
              {!to && (
                <span
                  aria-hidden="true"
                  className="text-brand-ink"
                >
                  {' '}
                  · now
                </span>
              )}
            </span>
            <span className="text-fg-muted">{outcome}</span>
          </div>
        </li>
      ))}
    </ol>
  </div>
);
