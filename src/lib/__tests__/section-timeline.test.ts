import { describe, expect, it } from 'vitest';
import { formatSectionNumber, getSectionTimelineStyle, getTimelineName } from '../section-timeline';

describe('section timeline', () => {
  it('pads the section number to two digits', () => {
    expect(formatSectionNumber(0)).toBe('00');
    expect(formatSectionNumber(12)).toBe('12');
  });

  it('names the view timeline after the section number', () => {
    expect(getTimelineName(1)).toBe('--s01');
    expect(getSectionTimelineStyle(2)).toEqual({ '--section-timeline': '--s02' });
  });
});
