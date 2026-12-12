import { describe, expect, it } from 'vitest';
import { buildPersonJsonLd, serializeJsonLd } from '../json-ld';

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

describe('serializeJsonLd', () => {
  it('escapes < so a value cannot close the script tag, and still parses back', () => {
    const data = { name: '</script><script>alert(1)</script>' };
    const json = serializeJsonLd(data);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(data);
  });
});
