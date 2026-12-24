import type { Profile } from 'content-collections';

// Lists only what is live; each new agent surface adds its own line.
export const buildLlmsTxt = ({
  name,
  headline,
  links,
}: Pick<Profile, 'name' | 'headline' | 'links'>): string => {
  const getUrl = (path: string): string => new URL(path, links.website).href;

  return `# ${name}

> ${headline}

The home and About pages return markdown when requested with \`Accept: text/markdown\`.

## Profile

- [CV](${getUrl('/cv.md')}): Experience, stack, education, languages and contact details, as markdown
- [Home](${getUrl('/')}): Headline, proof points, experience and contact
- [About](${getUrl('/about')}): Bio, experience and the full stack

## Elsewhere

- [GitHub](${links.github}): Code, including this site's repository
- [LinkedIn](${links.linkedin}): Professional profile
`;
};
