import { describe, expect, it } from 'vitest';
import {
  formatMarkLabel,
  getMarkOffsets,
  getMarkStyle,
  getRulerScopeStyle,
} from '../scroll-ruler.utils';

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

describe('getMarkOffsets', () => {
  it('puts each mark where its section starts to light', () => {
    // Home at 1725×960: hero, Experience, Contact.
    const offsets = getMarkOffsets({
      boxes: [
        { top: 93, height: 621 },
        { top: 961, height: 1194 },
        { top: 2155, height: 572 },
      ],
      viewport: 960,
      scrollable: 2003,
    });
    expect(offsets.map((offset) => offset.toFixed(3))).toEqual(['0.020', '0.216', '0.750']);
  });

  it('keeps marks a label apart and inside the ruler', () => {
    // About: Experience lights after 38px, right next to the hero's mark.
    expect(
      getMarkOffsets({
        boxes: [
          { top: 93, height: 545 },
          { top: 638, height: 840 },
        ],
        viewport: 960,
        scrollable: 762,
      }),
    ).toEqual([0.02, 0.1]);
    expect(
      getMarkOffsets({ boxes: [{ top: 5000, height: 100 }], viewport: 960, scrollable: 100 }),
    ).toEqual([0.95]);
  });

  it('falls back to the spacing when the page does not scroll', () => {
    const boxes = [
      { top: 0, height: 100 },
      { top: 100, height: 100 },
    ];
    expect(getMarkOffsets({ boxes, viewport: 960, scrollable: 0 })).toEqual([0.02, 0.1]);
  });
});
