import { describe, expect, it } from 'vitest';
import { getHomeTimeline } from '../experience-section.utils';

const outcome = 'Shipped it.';
const lead = { from: '2022-09', to: '2023-11', role: 'Lead', company: 'Vodafone', outcome };
const senior = { from: '2022-01', to: '2022-09', role: 'Senior', company: 'Vodafone', outcome };
const engineer = { from: '2020-05', to: '2022-01', role: 'Engineer', company: 'Vodafone', outcome };
const nelios = { from: '2019-11', to: '2020-05', role: 'Developer', company: 'Nelios', outcome };
const skipped = { from: '2018-10', to: '2019-10', role: 'Developer', company: 'Globex', outcome };
const firstJob = { from: '2016-07', to: '2018-10', role: 'Developer', company: 'Acme', outcome };

const summarize = (experience: Parameters<typeof getHomeTimeline>[0]) =>
  getHomeTimeline(experience).map(({ from, to, role, company, hasSkippedRoles }) => [
    `${from}/${to} ${role} · ${company}`,
    hasSkippedRoles,
  ]);

describe('getHomeTimeline', () => {
  it('spans every role at a company and shows the promotion', () => {
    expect(summarize([{ ...lead, logo: 'vodafone' }, senior, engineer])).toEqual([
      ['2020-05/2023-11 Engineer → Lead · Vodafone', false],
    ]);
  });

  it('leaves out companies without a logo, except the first job, and marks the skip', () => {
    expect(
      summarize([{ ...lead, logo: 'vodafone' }, { ...nelios, logo: 'nelios' }, skipped, firstJob]),
    ).toEqual([
      ['2022-09/2023-11 Lead · Vodafone', false],
      ['2019-11/2020-05 Developer · Nelios', true],
      ['2016-07/2018-10 Developer · Acme', false],
    ]);
  });

  it('marks no skip when every company is shown', () => {
    expect(summarize([{ ...nelios, logo: 'nelios' }, firstJob]).map(([, skip]) => skip)).toEqual([
      false,
      false,
    ]);
  });
});
