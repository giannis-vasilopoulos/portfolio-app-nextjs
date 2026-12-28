import type { Profile } from 'content-collections';
import { formatBio, profileToMarkdown } from 'lib/content/profile-markdown';

export interface AgentTool {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly result: Readonly<Record<string, unknown>>;
}

// The tools take no input, so each result is plain data.
export const getAgentTools = (
  profile: Omit<Profile, '_meta'>,
  now = new Date(),
): readonly AgentTool[] => {
  const { name, role, headline, location, email, availability, contactNote } = profile;
  const { links, stack, experience = [], education = [], languages = [] } = profile;

  return [
    {
      name: 'get_profile',
      title: 'Get profile',
      description: `Who ${name} is: role, bio, availability, stack, education, languages and contact links.`,
      result: {
        name,
        role,
        headline,
        bio: formatBio(profile, now),
        location,
        availability,
        stack,
        education,
        languages,
        email,
        contactNote,
        links,
      },
    },
    {
      name: 'get_experience',
      title: 'Get experience',
      description: `${name}'s work history, newest first: role, company, dates and outcome. No end date means the current job.`,
      result: {
        experience: experience.map(({ logo: _logo, homeOutcome: _homeOutcome, ...entry }) => entry),
      },
    },
    {
      name: 'get_cv',
      title: 'Get CV',
      description: `${name}'s full CV as markdown, with its public URL and a PDF version.`,
      result: {
        url: new URL('/cv.md', links.website).href,
        pdfUrl: new URL('/cv.pdf', links.website).href,
        markdown: profileToMarkdown(profile, now),
      },
    },
  ];
};
