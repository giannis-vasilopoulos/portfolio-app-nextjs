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

interface SectionBox {
  readonly top: number;
  readonly height: number;
}

interface MarkOffsetsParams {
  readonly boxes: readonly SectionBox[];
  readonly viewport: number;
  readonly scrollable: number;
}

// .gv-ruler-mark lights from `cover 20%` of its section's view timeline.
const LIT_FROM = 0.2;
// First mark as on the canvas; later ones keep a label's width apart and inside the ruler.
const FIRST_AT = 0.02;
const MIN_GAP = 0.08;
const LAST_AT = 0.95;

// The page progress (what the fill shows) at which each section's mark starts to light.
export const getMarkOffsets = ({ boxes, viewport, scrollable }: MarkOffsetsParams): number[] =>
  boxes.reduce<number[]>((offsets, { top, height }) => {
    const litAt = top - viewport + LIT_FROM * (viewport + height);
    const previous = offsets.at(-1);
    const floor = previous === undefined ? FIRST_AT : previous + MIN_GAP;
    const progress = scrollable > 0 ? litAt / scrollable : 0;
    offsets.push(Math.min(LAST_AT, Math.max(floor, progress)));
    return offsets;
  }, []);
