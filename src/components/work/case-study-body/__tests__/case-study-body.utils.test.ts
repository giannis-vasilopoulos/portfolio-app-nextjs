import { allCaseStudies } from 'content-collections';
import { describe, expect, it } from 'vitest';
import { buildHeadingId } from '../case-study-body.utils';

describe('buildHeadingId', () => {
  it.each([
    ['Key decisions', 'key-decisions'],
    ['One codebase, drawn once', 'one-codebase-drawn-once'],
    ["What I'd do differently", 'what-id-do-differently'],
    ['What I’d do differently?', 'what-id-do-differently'],
  ])('turns "%s" into "%s"', (text, id) => {
    expect(buildHeadingId(text)).toBe(id);
  });

  it.each(allCaseStudies.map(({ slug, content }) => [slug, content]))(
    'gives every section of %s a plain-text heading and its own id',
    (_slug, content) => {
      const headings = [...content.matchAll(/^## (.+)$/gm)].map((match) => match.at(1) ?? '');
      const ids = headings.map(buildHeadingId);

      expect(headings.filter((text) => /[`*_[\]]/.test(text))).toEqual([]);
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).not.toContain('');
    },
  );
});
