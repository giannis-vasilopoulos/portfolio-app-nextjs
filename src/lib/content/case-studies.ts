import { allCaseStudies, type CaseStudy } from 'content-collections';

// The only reader of `allCaseStudies`, so a draft can't reach a page or an agent surface.
export const getPublishedCaseStudies = (): readonly CaseStudy[] =>
  allCaseStudies.filter(({ draft }) => !draft).toSorted((a, b) => a.fig - b.fig);

export const getCaseStudy = (slug: string): CaseStudy | undefined =>
  getPublishedCaseStudies().find((caseStudy) => caseStudy.slug === slug);
