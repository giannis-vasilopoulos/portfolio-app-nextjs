import { describe, expect, it } from 'vitest';
import { caseStudyToMarkdown } from '../case-study-markdown';

describe('caseStudyToMarkdown', () => {
  it('writes the title, deck, spec rows and body, in the order of the page', () => {
    const markdown = caseStudyToMarkdown({
      title: 'A faster Home',
      deck: 'Home, rebuilt for slow phones.',
      role: 'Lead',
      timeline: { start: 'Nov 2025', end: 'Mar 2026' },
      tech: ['Next.js', 'MDX'],
      content: '## Results\n\nOne second.',
    });

    expect(markdown).toBe(`# A faster Home

Home, rebuilt for slow phones.

- **Role:** Lead
- **Timeline:** Nov 2025 → Mar 2026
- **Stack:** Next.js · MDX

## Results

One second.`);
  });
});
