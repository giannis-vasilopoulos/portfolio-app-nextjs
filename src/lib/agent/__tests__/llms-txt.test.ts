import { describe, expect, it } from 'vitest';
import { buildLlmsTxt } from '../llms-txt';

const llmsTxt = buildLlmsTxt({
  name: 'Ada Example',
  headline: 'Builds fast interfaces.',
  links: {
    website: 'https://example.com/',
    github: 'https://github.com/ada',
    linkedin: 'https://www.linkedin.com/in/ada/',
  },
});

describe('buildLlmsTxt', () => {
  it('opens with the H1 and the blockquote summary the format asks for', () => {
    expect(llmsTxt).toMatch(/^# Ada Example\n\n> Builds fast interfaces\.\n\n/);
  });

  it('links the site pages as absolute URLs on the profile website', () => {
    expect(llmsTxt).toContain('- [CV](https://example.com/cv.md): ');
    expect(llmsTxt).toContain('- [CV (PDF)](https://example.com/cv.pdf): ');
    expect(llmsTxt).toContain('- [Home](https://example.com/): ');
    expect(llmsTxt).toContain('- [About](https://example.com/about): ');
  });

  it('links the external profiles', () => {
    expect(llmsTxt).toContain('- [GitHub](https://github.com/ada): ');
    expect(llmsTxt).toContain('- [LinkedIn](https://www.linkedin.com/in/ada/): ');
  });
});
