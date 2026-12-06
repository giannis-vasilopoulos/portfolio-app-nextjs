import type { Profile } from 'content-collections';

type ProfileSummary = Omit<Profile, '_meta'>;

export const getYearsSince = (since: string, now: Date): number => {
  const [year, month] = since.split('-').map(Number);
  const isBeforeAnniversary = now.getMonth() + 1 < month;

  return now.getFullYear() - year - (isBeforeAnniversary ? 1 : 0);
};

export const formatBio = (profile: Pick<Profile, 'bio' | 'since'>, now = new Date()): string =>
  profile.bio.replaceAll('{years}', String(getYearsSince(profile.since, now)));

export const profileToMarkdown = (profile: ProfileSummary, now = new Date()): string =>
  [
    `# ${profile.name} — ${profile.role}`,
    profile.headline,
    '## About',
    formatBio(profile, now),
    '## Stack',
    profile.stack.map(({ group, items }) => `- **${group}:** ${items.join(', ')}`).join('\n'),
    '## Links',
    [
      `- Website: ${profile.links.website}`,
      `- GitHub: ${profile.links.github}`,
      `- LinkedIn: ${profile.links.linkedin}`,
    ].join('\n'),
  ].join('\n\n');
