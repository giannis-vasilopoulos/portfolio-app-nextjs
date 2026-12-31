import { describe, expect, it } from 'vitest';
import { siteUrl } from 'lib/site';
import { buildCaseStudyJsonLd, buildPersonJsonLd, serializeJsonLd } from '../json-ld';

const profile = {
  name: 'Ada Example',
  role: 'Frontend Engineer',
  headline: 'Builds fast interfaces.',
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

describe('buildPersonJsonLd', () => {
  it('maps the profile to a schema.org Person', () => {
    expect(buildPersonJsonLd(profile)).toEqual({
      '@type': 'Person',
      name: 'Ada Example',
      jobTitle: 'Frontend Engineer',
      description: 'Builds fast interfaces.',
      url: 'https://example.com/',
      knowsAbout: ['TypeScript', 'JavaScript', 'GraphQL'],
      sameAs: ['https://github.com/ada', 'https://www.linkedin.com/in/ada/'],
    });
  });
});

describe('buildCaseStudyJsonLd', () => {
  it('maps a case study to a schema.org CreativeWork by the profile owner', () => {
    const caseStudy = {
      slug: 'faster-home',
      title: 'A faster Home',
      outcome: 'Home loads in one second.',
      year: 2025,
      tech: ['Next.js', 'React'],
    };

    expect(buildCaseStudyJsonLd(caseStudy, profile)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: 'A faster Home',
      description: 'Home loads in one second.',
      url: new URL('/work/faster-home', siteUrl).href,
      dateCreated: '2025',
      keywords: ['Next.js', 'React'],
      author: buildPersonJsonLd(profile),
    });
  });
});

describe('serializeJsonLd', () => {
  it('escapes < so a value cannot close the script tag, and still parses back', () => {
    const data = { name: '</script><script>alert(1)</script>' };
    const json = serializeJsonLd(data);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(data);
  });
});
