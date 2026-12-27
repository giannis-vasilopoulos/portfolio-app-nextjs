import { describe, expect, it } from 'vitest';
import { getHomeTimeline } from '../experience-section.utils';

const outcome = 'Shipped it.';
const current = { from: '2026-08', role: 'Lead', company: 'Acme', outcome };
const previous = { from: '2023-11', to: '2026-07', role: 'Lead', company: 'Initech', outcome };
const lead = { from: '2022-09', to: '2023-11', role: 'Chapter Lead', company: 'Hooli', outcome };
const engineer = { from: '2020-05', to: '2022-09', role: 'Engineer', company: 'Hooli', outcome };
const older = { from: '2019-11', to: '2020-05', role: 'Developer', company: 'Globex', outcome };
const firstJob = {
  from: '2016-07',
  to: '2018-10',
  role: 'Developer',
  company: 'Umbrella',
  outcome,
};

describe('getHomeTimeline', () => {
  it('merges the roles at one company under the newest title', () => {
    expect(getHomeTimeline([{ ...lead, homeOutcome: 'Promoted.' }, engineer])).toEqual([
      { ...lead, from: '2020-05', outcome: 'Promoted.', isLineDashed: false },
    ]);
  });

  it('sums up the early career in one last entry, after a dashed line', () => {
    const entries = getHomeTimeline([lead, engineer, older, firstJob]);

    expect(entries.map(({ company, isLineDashed }) => [company, isLineDashed])).toEqual([
      ['Hooli', true],
      ['Globex, Umbrella', false],
    ]);
    expect(entries.at(-1)).toMatchObject({ from: '2016-07', to: '2020-05', role: 'Developer' });
  });

  it('gives a new job its own entry without moving a later role into the early career', () => {
    const next = { from: '2027-01', role: 'Staff', company: 'Next', outcome };
    const entries = getHomeTimeline([next, current, previous, lead, engineer, older, firstJob]);

    expect(entries.map(({ company }) => company)).toEqual([
      'Next',
      'Acme',
      'Initech',
      'Hooli',
      'Globex, Umbrella',
    ]);
  });
});
