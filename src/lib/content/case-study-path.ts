import type { CaseStudy } from 'content-collections';

export const getCaseStudyPath = (slug: CaseStudy['slug']): string => `/work/${slug}`;
