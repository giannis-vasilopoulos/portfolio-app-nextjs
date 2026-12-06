import { describe, expect, it } from 'vitest';
import { formatBio, getYearsSince, profileToMarkdown } from '../profileMarkdown';

const profile = {
  name: 'Ada Example',
  role: 'Frontend Engineer',
  headline: 'Builds fast interfaces.',
  since: '2016-07',
  bio: 'Shipping for {years} years.',
  links: {
    website: 'https://example.com/',
    github: 'https://github.com/ada',
    linkedin: 'https://www.linkedin.com/in/ada/',
  },
  stack: [
    { group: 'Languages', items: ['TypeScript', 'JavaScript'] },
    { group: 'APIs', items: ['GraphQL'] },
  ],
};

describe('getYearsSince', () => {
  it('counts a year only once its month comes round', () => {
    expect(getYearsSince('2016-07', new Date(2026, 5, 30))).toBe(9);
    expect(getYearsSince('2016-07', new Date(2026, 6, 1))).toBe(10);
  });
});

describe('formatBio', () => {
  it('fills the {years} token from since', () => {
    expect(formatBio(profile, new Date(2026, 11, 6))).toBe('Shipping for 10 years.');
  });
});

describe('profileToMarkdown', () => {
  const markdown = profileToMarkdown(profile, new Date(2026, 11, 6));

  it('opens with the name and role, then the headline and bio', () => {
    expect(markdown).toMatch(/^# Ada Example — Frontend Engineer\n\nBuilds fast interfaces\./);
    expect(markdown).toContain('## About\n\nShipping for 10 years.');
  });

  it('lists every stack group and link', () => {
    expect(markdown).toContain('- **Languages:** TypeScript, JavaScript\n- **APIs:** GraphQL');
    expect(markdown).toContain('- GitHub: https://github.com/ada');
    expect(markdown).toContain('- LinkedIn: https://www.linkedin.com/in/ada/');
  });
});
