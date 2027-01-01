import type { CaseStudy, Profile } from 'content-collections';
import { getCaseStudyPath } from 'lib/content/case-study-path';

// Lists only what is live; each new agent surface adds its own line.
export const buildLlmsTxt = (
  {
    name,
    headline,
    links: { website, github, linkedin },
  }: Pick<Profile, 'name' | 'headline' | 'links'>,
  caseStudies: readonly Pick<CaseStudy, 'slug' | 'title' | 'outcome'>[],
): string => {
  const getUrl = (path: string): string => new URL(path, website).href;
  const workLines = caseStudies.map(
    ({ slug, title, outcome }) => `- [${title}](${getUrl(getCaseStudyPath(slug))}): ${outcome}`,
  );
  const work = workLines.length > 0 ? `## Work\n\n${workLines.join('\n')}\n\n` : '';

  return `# ${name}

> ${headline}

The home, About and case study pages return markdown when requested with \`Accept: text/markdown\`.

## Profile

- [CV](${getUrl('/cv.md')}): Experience, stack, education, languages and contact details, as markdown
- [CV (PDF)](${getUrl('/cv.pdf')}): The CV as a PDF, for people
- [Home](${getUrl('/')}): Introduction, experience and contact
- [About](${getUrl('/about')}): Bio, experience and the full stack

${work}## Agents

- [MCP server](${getUrl('/.well-known/mcp/server-card.json')}): Read-only tools for the profile, work history, CV and case studies, over Streamable HTTP at ${getUrl('/api/mcp')}

## Elsewhere

- [GitHub](${github}): Code, including this site's repository
- [LinkedIn](${linkedin}): Professional profile
`;
};
