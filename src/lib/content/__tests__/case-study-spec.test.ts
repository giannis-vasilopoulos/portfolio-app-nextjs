import { describe, expect, it } from 'vitest';
import { buildSpecRows } from '../case-study-spec';

describe('buildSpecRows', () => {
  it('lists every filled field in the order of the sheet', () => {
    const rows = buildSpecRows({
      tldr: 'One source, no drift.',
      role: 'Architect',
      team: 'Solo',
      timeline: { start: 'Nov 2025', end: 'Mar 2026' },
      tech: ['Next.js', 'MDX'],
    });

    expect(rows).toEqual([
      { label: 'TL;DR', value: 'One source, no drift.' },
      { label: 'Role', value: 'Architect' },
      { label: 'Team', value: 'Solo' },
      { label: 'Timeline', value: 'Nov 2025 → Mar 2026' },
      { label: 'Stack', value: 'Next.js · MDX' },
    ]);
  });

  it('leaves out the fields a study does not have', () => {
    expect(buildSpecRows({ tech: ['MDX'] })).toEqual([{ label: 'Stack', value: 'MDX' }]);
  });

  it('calls a timeline without an end ongoing', () => {
    expect(buildSpecRows({ timeline: { start: 'Nov 2026' }, tech: ['MDX'] })).toContainEqual({
      label: 'Timeline',
      value: 'Nov 2026 → ongoing',
    });
  });
});
