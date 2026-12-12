import type { JSX } from 'react';
import { cn } from 'cn';

interface TimelineEntry {
  readonly from: string;
  readonly to?: string;
  readonly role: string;
  readonly company: string;
  readonly outcome: string;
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
      className="m-0 p-0 list-none"
    >
      {entries.map(({ from, to, role, company, outcome }) => (
        <li
          key={`${company}-${from}`}
          className="group gap-x-3 @md:grid-cols-[8.75rem_1.5rem_minmax(0,1fr)] grid grid-cols-[1.5rem_minmax(0,1fr)]"
        >
          <span className="font-mono text-mono text-fg-muted @md:col-start-1 @md:row-start-1 col-start-2">
            <time dateTime={from}>{getYear(from)}</time>
            {(!to || getYear(to) !== getYear(from)) && (
              <>–{to ? <time dateTime={to}>{getYear(to)}</time> : 'now'}</>
            )}
          </span>
          <span
            aria-hidden="true"
            className="@md:col-start-2 @md:row-span-1 relative col-start-1 row-span-2 row-start-1 flex justify-center"
          >
            <span className="inset-y-0 border-line absolute border-l-[1.5px] group-last:hidden" />
            <span
              className={cn(
                'mt-1 border-line relative size-[11px] rounded-full border-[1.5px]',
                to ? 'bg-bg' : 'bg-line',
              )}
            />
          </span>
          <div className="gap-1 pb-5 text-body-sm @md:col-start-3 @md:row-start-1 col-start-2 flex flex-col">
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
