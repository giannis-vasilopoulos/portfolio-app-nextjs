import { describe, expect, it, vi } from 'vitest';
import { getCaseStudy, getPublishedCaseStudies } from '../case-studies';

vi.mock('content-collections', () => ({
  allCaseStudies: [
    { slug: 'third', fig: 3, draft: false },
    { slug: 'hidden', fig: 2, draft: true },
    { slug: 'first', fig: 1, draft: false },
  ],
}));

describe('getPublishedCaseStudies', () => {
  it('leaves drafts out and sorts by figure number', () => {
    expect(getPublishedCaseStudies().map(({ slug }) => slug)).toEqual(['first', 'third']);
  });
});

describe('getCaseStudy', () => {
  it('finds a published study by its slug', () => {
    expect(getCaseStudy('third')).toMatchObject({ fig: 3 });
  });

  it.each(['hidden', 'unknown'])('gives nothing for the draft or unknown slug "%s"', (slug) => {
    expect(getCaseStudy(slug)).toBeUndefined();
  });
});
