import { describe, expect, it } from 'vitest';
import { formatMarkLabel, getMarkStyle, getRulerScopeStyle } from '../scroll-ruler.utils';

describe('scroll ruler', () => {
  it('labels a mark like the canvas', () => {
    expect(formatMarkLabel(0)).toBe('§00');
  });

  it('scopes every section timeline', () => {
    expect(getRulerScopeStyle([0, 1, 2])).toEqual({ '--ruler-scope': '--s00, --s01, --s02' });
  });

  it('spreads marks evenly from 2%', () => {
    const offsets = [0, 1, 2].map((index) => getMarkStyle({ number: index, index, count: 3 }));
    expect(offsets.map((style) => style['--mark-at'])).toEqual(['2%', '34%', '66%']);
    expect(getMarkStyle({ number: 2, index: 1, count: 2 })).toEqual({
      '--mark': '--s02',
      '--mark-at': '50%',
    });
  });
});
