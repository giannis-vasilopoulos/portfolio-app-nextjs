import type { CaseStudy } from 'content-collections';
import { getCaseStudyPath } from './case-study-path';

export const formatWork = (
  caseStudies: readonly Pick<CaseStudy, 'slug' | 'title' | 'outcome'>[],
  website: string,
): string => {
  const lines = caseStudies.map(
    ({ slug, title, outcome }) =>
      `- [${title}](${new URL(getCaseStudyPath(slug), website).href}): ${outcome}`,
  );

  return lines.length > 0 ? `## Work\n\n${lines.join('\n')}` : '';
};
