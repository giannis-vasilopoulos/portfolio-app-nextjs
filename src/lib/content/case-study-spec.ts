import type { CaseStudy } from 'content-collections';

export interface SpecRow {
  readonly label: string;
  readonly value: string;
}

type SpecFields = Pick<CaseStudy, 'tldr' | 'role' | 'team' | 'timeline' | 'tech'>;

export const buildSpecRows = ({
  tldr,
  role,
  team,
  timeline,
  tech,
}: SpecFields): readonly SpecRow[] =>
  [
    { label: 'TL;DR', value: tldr },
    { label: 'Role', value: role },
    { label: 'Team', value: team },
    { label: 'Timeline', value: timeline && `${timeline.start} → ${timeline.end ?? 'ongoing'}` },
    { label: 'Stack', value: tech.join(' · ') },
  ].filter((row): row is SpecRow => Boolean(row.value));
