'use client';

import { useEffect, useRef, type JSX } from 'react';
import { getTimelineName } from 'lib/section-timeline';
import { formatMarkLabel, getMarkOffsets, getMarkStyle } from './scroll-ruler.utils';

interface RulerMarksProps {
  readonly sections: readonly number[];
}

// Server render spreads the marks evenly; on the client each moves to where its section lights.
export const RulerMarks = ({ sections }: RulerMarksProps): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const marks = ref.current?.querySelectorAll<HTMLElement>(':scope > span');
    if (!marks) return undefined;
    const placeMarks = (): void => {
      // Hidden below md: skip measuring; crossing to md fires a resize.
      if (!ref.current?.offsetParent) return;

      const byTimeline = new Map(
        [...document.querySelectorAll('section')].map((section) => [
          getComputedStyle(section).getPropertyValue('view-timeline-name'),
          section,
        ]),
      );
      const found = sections.map((number) => byTimeline.get(getTimelineName(number)));

      // No scroll timelines (or a section missing): keep the server's even spread.
      if (found.includes(undefined)) return;

      const boxes = found.map((section) => {
        const { top, height } = section!.getBoundingClientRect();
        return { top: top + window.scrollY, height };
      });
      const { clientHeight, scrollHeight } = document.documentElement;
      const offsets = getMarkOffsets({
        boxes,
        viewport: clientHeight,
        scrollable: scrollHeight - clientHeight,
      });
      offsets.forEach((offset, index) => {
        marks[index]?.style.setProperty('--mark-at', `${(offset * 100).toFixed(2)}%`);
      });
    };
    // Body size covers fonts and content; window resize covers a height-only viewport change.
    const observer = new ResizeObserver(placeMarks);
    observer.observe(document.body);
    window.addEventListener('resize', placeMarks);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', placeMarks);
    };
  }, [sections]);

  return (
    <div
      ref={ref}
      className="absolute inset-x-0 top-0 hidden md:block"
    >
      {sections.map((number, index) => (
        <span
          key={number}
          className="absolute top-0 left-(--mark-at)"
          style={getMarkStyle({ number, index, count: sections.length })}
        >
          <span className="gv-ruler-mark absolute -top-[3px] size-[9px] rounded-full bg-brand-ink" />
          {/* Below the ticks: at the canvas's -6px the fill strikes the label through. */}
          <span className="absolute top-1.5 left-3.5 font-mono text-[0.6875rem] leading-[normal] whitespace-nowrap text-fg-muted">
            {formatMarkLabel(number)}
          </span>
        </span>
      ))}
    </div>
  );
};
