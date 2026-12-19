import type { CSSProperties } from 'react';

export const formatSectionNumber = (number: number): string => String(number).padStart(2, '0');

// A section's named view timeline, so the scroll ruler's mark for that number lights while it passes.
export const getTimelineName = (number: number): string => `--s${formatSectionNumber(number)}`;

export const sectionTimelineClass = '[view-timeline-name:var(--section-timeline)]';

export const getSectionTimelineStyle = (number: number): CSSProperties => ({
  '--section-timeline': getTimelineName(number),
});
