import type { CaseStudy } from 'content-collections';
import { buildSpecRows } from './case-study-spec';

type MarkdownFields = Pick<
  CaseStudy,
  'title' | 'deck' | 'tldr' | 'role' | 'team' | 'timeline' | 'tech' | 'content'
>;

export const caseStudyToMarkdown = (
  caseStudy: MarkdownFields,
  figureDescription?: string,
): string => {
  const { title, deck, content } = caseStudy;

  return [
    `# ${title}`,
    deck,
    buildSpecRows(caseStudy)
      .map(({ label, value }) => `- **${label}:** ${value}`)
      .join('\n'),
    figureDescription && `**Fig. 1:** ${figureDescription}`,
    content,
  ]
    .filter(Boolean)
    .join('\n\n');
};
