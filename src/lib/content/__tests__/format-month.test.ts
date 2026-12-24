import { describe, expect, it } from 'vitest';
import { formatMonth } from '../format-month';

describe('formatMonth', () => {
  it.each([
    ['2026-12-07', 'December 2026'],
    ['2027-01-01', 'January 2027'],
  ])('formats %s as %s', (isoDate, expected) => {
    expect(formatMonth(isoDate)).toBe(expected);
  });
});
