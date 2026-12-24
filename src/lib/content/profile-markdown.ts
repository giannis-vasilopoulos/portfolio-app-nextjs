import type { Profile } from 'content-collections';

const getYearsSince = (since: string, now: Date): number => {
  const [year, month] = since.split('-').map(Number);
  const isBeforeAnniversary = now.getMonth() + 1 < month;

  return now.getFullYear() - year - (isBeforeAnniversary ? 1 : 0);
};

export const formatBio = (profile: Pick<Profile, 'bio' | 'since'>, now = new Date()): string =>
  profile.bio.replaceAll('{years}', String(getYearsSince(profile.since, now)));

const formatAvailability = ({ availability }: Omit<Profile, '_meta'>): readonly string[] =>
  availability
    ? [
        '## Availability',
        `${availability.roleType} roles from ${availability.from} · ${availability.location}.`,
      ]
    : [];

const formatExperience = ({ experience = [] }: Omit<Profile, '_meta'>): readonly string[] =>
  experience.length > 0
    ? [
        '## Experience',
        experience
          .map(
            ({ from, to, role, company, outcome }) =>
              `- **${role}, ${company}** (${from} – ${to ?? 'present'}): ${outcome}`,
          )
          .join('\n'),
      ]
    : [];

const formatEducation = ({ education = [] }: Omit<Profile, '_meta'>): readonly string[] =>
  education.length > 0
    ? [
        '## Education',
        education
          .map(
            ({ from, to, degree, institution }) =>
              `- **${degree}, ${institution}** (${from} – ${to})`,
          )
          .join('\n'),
      ]
    : [];

const formatLanguages = ({ languages = [] }: Omit<Profile, '_meta'>): readonly string[] =>
  languages.length > 0
    ? ['## Languages', languages.map(({ name, level }) => `- **${name}:** ${level}`).join('\n')]
    : [];

export const profileToMarkdown = (profile: Omit<Profile, '_meta'>, now = new Date()): string =>
  [
    `# ${profile.name} — ${profile.role}`,
    '## About',
    formatBio(profile, now),
    ...formatAvailability(profile),
    ...formatExperience(profile),
    '## Stack',
    profile.stack.map(({ group, items }) => `- **${group}:** ${items.join(', ')}`).join('\n'),
    ...formatEducation(profile),
    ...formatLanguages(profile),
    ...(profile.contactNote ? ['## Contact', profile.contactNote] : []),
    '## Links',
    [
      profile.email && `- Email: ${profile.email}`,
      `- Website: ${profile.links.website}`,
      `- GitHub: ${profile.links.github}`,
      `- LinkedIn: ${profile.links.linkedin}`,
    ]
      .filter(Boolean)
      .join('\n'),
  ].join('\n\n');
