import type { JSX, ReactNode } from 'react';
import { formatMarkLabel, getMarkStyle, getRulerScopeStyle } from './scroll-ruler.utils';

interface ScrollRulerProps {
  // Section numbers in render order; the hero is 0.
  readonly sections: readonly number[];
  readonly children: ReactNode;
}

// Minor tick every 2%, major every 10% (the canvas's 1000-unit scale).
const TICKS = Array.from(
  { length: 51 },
  (_, index) => `M${index * 20} 0V${index % 5 === 0 ? 8 : 4}`,
).join('');

// M2 (GV sheet 9): wraps the page, so its sections' view timelines are in scope for the marks.
export const ScrollRuler = ({ sections, children }: ScrollRulerProps): JSX.Element => (
  <div
    className="[timeline-scope:var(--ruler-scope)]"
    style={getRulerScopeStyle(sections)}
  >
    <div
      aria-hidden="true"
      className="gv-ruler sticky top-(--header-h) z-(--header-z) border-b border-border bg-header-bg px-5 md:px-16"
    >
      <div className="relative h-2.5 md:h-5">
        <svg
          viewBox="0 0 1000 8"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 h-2 w-full"
        >
          <path
            d={TICKS}
            className="fill-none stroke-line-muted"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="gv-ruler-fill absolute inset-x-0 top-0 h-0.5 bg-line" />
        {sections.map((number, index) => (
          <span
            key={number}
            className="absolute top-0 left-(--mark-at) hidden md:block"
            style={getMarkStyle({ number, index, count: sections.length })}
          >
            <span className="gv-ruler-mark absolute -top-[3px] size-[9px] rounded-full bg-brand-ink" />
            <span className="absolute -top-[6px] left-3.5 font-mono text-[0.6875rem] leading-[normal] whitespace-nowrap text-fg-muted">
              {formatMarkLabel(number)}
            </span>
          </span>
        ))}
      </div>
    </div>
    {children}
  </div>
);
