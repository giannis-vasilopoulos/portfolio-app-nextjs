import type { CaseStudy } from 'content-collections';

export type ProjectCardStudy = Pick<
  CaseStudy,
  'slug' | 'title' | 'fig' | 'year' | 'role' | 'outcome' | 'tech'
>;
