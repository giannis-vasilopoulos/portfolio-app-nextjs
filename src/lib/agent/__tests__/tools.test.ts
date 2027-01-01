import { describe, expect, it } from 'vitest';
import { getAgentTools } from '../tools';

type Params = Parameters<typeof getAgentTools>[0];

const PROFILE: Params['profile'] = {
  name: 'Ada Example',
  role: 'Engineer',
  headline: 'Builds fast interfaces.',
  since: '2016-07',
  cv: { updated: '2026-12-07', size: '169 KB' },
  bio: 'Shipping for {years} years.',
  stack: [{ group: 'Languages', items: ['TypeScript'] }],
  links: {
    website: 'https://example.com/',
    github: 'https://github.com/ada',
    linkedin: 'https://www.linkedin.com/in/ada/',
  },
};

const CASE_STUDY = {
  slug: 'faster-home',
  title: 'A faster Home',
  outcome: 'Home loads in one second.',
  role: 'Lead',
  year: 2025,
  tech: ['Next.js'],
  content: 'The full text.',
};

const NOW = new Date('2026-12-24');
const tools = getAgentTools({ profile: PROFILE, caseStudies: [CASE_STUDY], now: NOW });

const getResult = (name: string) => tools.find((tool) => tool.name === name)?.result;

describe('getAgentTools', () => {
  it('computes the years in the bio', () => {
    expect(getResult('get_profile')).toMatchObject({ bio: 'Shipping for 10 years.' });
  });

  it('returns empty lists for optional sections the profile leaves out', () => {
    expect(getResult('get_profile')).toMatchObject({ education: [], languages: [] });
    expect(getResult('get_experience')).toEqual({ experience: [] });
  });

  it('leaves the fields only Home uses out of the experience entries', () => {
    const entry = { from: '2020-05', role: 'Engineer', company: 'Acme', outcome: 'Shipped it.' };
    const [, experienceTool] = getAgentTools({
      profile: {
        ...PROFILE,
        experience: [{ ...entry, logo: 'vodafone', homeOutcome: 'Promoted.' }],
      },
      caseStudies: [],
    });

    expect(experienceTool.result).toEqual({ experience: [entry] });
  });

  it('returns the CV markdown with absolute URLs for it and the PDF', () => {
    expect(getResult('get_cv')?.url).toBe('https://example.com/cv.md');
    expect(getResult('get_cv')?.pdfUrl).toBe('https://example.com/cv.pdf');
    expect(getResult('get_cv')?.markdown).toMatch(/^# Ada Example — Engineer/);
  });

  it('lists the case studies with absolute URLs and without their text', () => {
    const { slug: _slug, content: _content, ...summary } = CASE_STUDY;

    expect(getResult('list_case_studies')).toEqual({
      caseStudies: [{ ...summary, url: 'https://example.com/work/faster-home' }],
    });
  });
});
