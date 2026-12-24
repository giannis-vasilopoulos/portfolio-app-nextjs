import { describe, expect, it } from 'vitest';
import { formatBio, profileToMarkdown } from '../profile-markdown';

const profile = {
  name: 'Ada Example',
  role: 'Frontend Engineer',
  headline: 'Builds fast interfaces.',
  since: '2016-07',
  cv: { updated: '2026-12-07', size: '169 KB' },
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

describe('formatBio', () => {
  it('fills the {years} token from since, counting a year only once its month comes round', () => {
    expect(formatBio(profile, new Date(2026, 5, 30))).toBe('Shipping for 9 years.');
    expect(formatBio(profile, new Date(2026, 6, 1))).toBe('Shipping for 10 years.');
  });
});

describe('profileToMarkdown', () => {
  const markdown = profileToMarkdown(profile, new Date(2026, 11, 6));

  it('opens with the name and role, then the bio', () => {
    expect(markdown).toMatch(/^# Ada Example — Frontend Engineer\n\n## About\n/);
    expect(markdown).toContain('## About\n\nShipping for 10 years.');
  });

  it('lists every stack group and link', () => {
    expect(markdown).toContain('- **Languages:** TypeScript, JavaScript\n- **APIs:** GraphQL');
    expect(markdown).toContain('- GitHub: https://github.com/ada');
    expect(markdown).toContain('- LinkedIn: https://www.linkedin.com/in/ada/');
  });
});

describe('profileToMarkdown with the optional fields', () => {
  const markdown = profileToMarkdown(
    {
      ...profile,
      email: 'ada@example.com',
      availability: { roleType: 'Staff Frontend', location: 'Remote', from: 'March 2027' },
      contactNote: 'I reply within a day.',
      experience: [
        { from: '2024-01', role: 'Lead', company: 'Acme', outcome: 'Shipped it.' },
        {
          from: '2020-05',
          to: '2023-12',
          role: 'Engineer',
          company: 'Initech',
          outcome: 'Fixed it.',
        },
      ],
      education: [
        {
          from: '2014-09',
          to: '2018-07',
          degree: 'BSc Computing',
          institution: 'Example University',
        },
      ],
      languages: [{ name: 'English', level: 'Proficient' }],
    },
    new Date(2026, 11, 6),
  );

  it('adds availability after the bio', () => {
    expect(markdown).toContain('## Availability\n\nStaff Frontend roles from March 2027 · Remote.');
    expect(markdown.indexOf('## About')).toBeLessThan(markdown.indexOf('## Availability'));
  });

  it('puts the contact note right before the links', () => {
    expect(markdown).toContain('## Contact\n\nI reply within a day.\n\n## Links');
  });

  it('lists experience newest first, with an open end as present', () => {
    expect(markdown).toContain(
      '- **Lead, Acme** (2024-01 – present): Shipped it.\n- **Engineer, Initech** (2020-05 – 2023-12): Fixed it.',
    );
  });

  it('lists education, then languages, after the stack', () => {
    expect(markdown).toContain(
      '- **APIs:** GraphQL\n\n## Education\n\n- **BSc Computing, Example University** (2014-09 – 2018-07)\n\n## Languages\n\n- **English:** Proficient',
    );
  });

  it('puts the email first among the links', () => {
    expect(markdown).toContain('## Links\n\n- Email: ada@example.com\n- Website:');
  });

  it('leaves the optional sections out when the fields are missing', () => {
    const minimal = profileToMarkdown(profile, new Date(2026, 11, 6));
    expect(minimal).not.toContain('## Availability');
    expect(minimal).not.toContain('## Experience');
    expect(minimal).not.toContain('## Education');
    expect(minimal).not.toContain('## Languages');
    expect(minimal).not.toContain('## Contact');
    expect(minimal).not.toContain('Email:');
  });
});

describe('profileToMarkdown without availability', () => {
  it('keeps the contact note', () => {
    const markdown = profileToMarkdown({ ...profile, contactNote: 'I reply within a day.' });
    expect(markdown).not.toContain('## Availability');
    expect(markdown).toContain('## Contact\n\nI reply within a day.');
  });
});
