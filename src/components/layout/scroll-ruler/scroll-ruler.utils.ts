import type { CSSProperties } from 'react';
import { formatSectionNumber, getTimelineName } from 'lib/section-timeline';

interface MarkStyleParams {
  readonly number: number;
  readonly index: number;
  readonly count: number;
}

export const formatMarkLabel = (number: number): string => `§${formatSectionNumber(number)}`;

// Lists the sections' timelines on a shared ancestor, so the ruler marks can read them.
export const getRulerScopeStyle = (sections: readonly number[]): CSSProperties => ({
  '--ruler-scope': sections.map(getTimelineName).join(', '),
});

// Marks spread evenly from 2%, as on the canvas (Motion-Proto: 2%, 38%, 66%).
export const getMarkStyle = ({ number, index, count }: MarkStyleParams): CSSProperties => ({
  '--mark': getTimelineName(number),
  '--mark-at': `${2 + (index * 96) / count}%`,
});
