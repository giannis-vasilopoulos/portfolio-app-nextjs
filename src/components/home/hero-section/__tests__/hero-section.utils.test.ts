import { describe, expect, it } from 'vitest';
import { splitAround } from '../hero-section.utils';

describe('splitAround', () => {
  it('splits around the first match', () => {
    expect(splitAround('fast, AI-native products', 'AI-native')).toEqual(['fast, ', ' products']);
  });

  it('returns undefined when the part is missing or absent from the text', () => {
    expect(splitAround('fast products', 'AI-native')).toBeUndefined();
    expect(splitAround('fast products', undefined)).toBeUndefined();
    expect(splitAround('fast products', '')).toBeUndefined();
  });
});
