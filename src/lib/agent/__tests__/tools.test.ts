import { describe, expect, it } from 'vitest';
import { getAgentTools } from '../tools';

const tools = getAgentTools(
  {
    name: 'Ada Example',
    role: 'Engineer',
    headline: 'Builds fast interfaces.',
    since: '2016-07',
    bio: 'Shipping for {years} years.',
    stack: [{ group: 'Languages', items: ['TypeScript'] }],
    links: {
      website: 'https://example.com/',
      github: 'https://github.com/ada',
      linkedin: 'https://www.linkedin.com/in/ada/',
    },
  },
  new Date('2026-12-24'),
);

const getResult = (name: string) => tools.find((tool) => tool.name === name)?.result;

describe('getAgentTools', () => {
  it('computes the years in the bio', () => {
    expect(getResult('get_profile')).toMatchObject({ bio: 'Shipping for 10 years.' });
  });

  it('returns empty lists for optional sections the profile leaves out', () => {
    expect(getResult('get_profile')).toMatchObject({ education: [], languages: [] });
    expect(getResult('get_experience')).toEqual({ experience: [] });
  });

  it('returns the CV markdown with its absolute URL', () => {
    expect(getResult('get_cv')?.url).toBe('https://example.com/cv.md');
    expect(getResult('get_cv')?.markdown).toMatch(/^# Ada Example — Engineer/);
  });
});
