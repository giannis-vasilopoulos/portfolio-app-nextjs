import type { CaseStudy, Profile } from 'content-collections';
import { getCaseStudyPath } from 'lib/content/case-study-path';
import { formatBio, profileToMarkdown } from 'lib/content/profile-markdown';

export interface AgentTool {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly result: Readonly<Record<string, unknown>>;
}

interface AgentToolsParams {
  readonly profile: Omit<Profile, '_meta'>;
  readonly caseStudies: readonly Pick<
    CaseStudy,
    'slug' | 'title' | 'outcome' | 'role' | 'year' | 'tech'
  >[];
  readonly now?: Date;
}

// The tools take no input, so each result is plain data.
export const getAgentTools = ({
  profile,
  caseStudies,
  now = new Date(),
}: AgentToolsParams): readonly AgentTool[] => {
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
    {
      name: 'list_case_studies',
      title: 'List case studies',
      description: `${name}'s case studies: title, outcome, role, year, tech and URL. Request a URL with "Accept: text/markdown" for the full text.`,
      // No body text: the root layout sends every result to every page.
      result: {
        caseStudies: caseStudies.map(({ slug, title, outcome, role: studyRole, year, tech }) => ({
          title,
          outcome,
          role: studyRole,
          year,
          tech,
          url: new URL(getCaseStudyPath(slug), links.website).href,
        })),
      },
    },
  ];
};
