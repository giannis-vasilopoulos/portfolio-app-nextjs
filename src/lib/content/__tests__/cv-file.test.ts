import { statSync } from 'node:fs';
import { profile } from 'content-collections';
import { expect, it } from 'vitest';

it('cv.size in profile.yaml matches public/cv.pdf', () => {
  const { size } = statSync('public/cv.pdf');
  expect(profile.cv.size).toBe(`${Math.round(size / 1000)} KB`);
});
