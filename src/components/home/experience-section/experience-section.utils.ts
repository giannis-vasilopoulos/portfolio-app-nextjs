import type { ComponentProps } from 'react';
import type { Profile } from 'content-collections';
import type { Timeline } from 'components/signature/timeline/Timeline';

type Experience = Readonly<NonNullable<Profile['experience']>>;

// A date, not a row count: a new job must not push a later role into the early-career entry.
const EARLY_CAREER_END = '2020-05';

const getCompanies = (roles: Experience): readonly string[] => [
  ...new Set(roles.map(({ company }) => company)),
];

// Home is the short version: one entry per company, then one for the whole early career.
export const getHomeTimeline = (
  experience: Experience,
): ComponentProps<typeof Timeline>['entries'] => {
  const early = experience.filter(({ to }) => to && to <= EARLY_CAREER_END);
  const recent = experience.filter((role) => !early.includes(role));
  const groups = [
    ...getCompanies(recent).map((name) => recent.filter(({ company }) => company === name)),
    early,
  ].filter((roles) => roles.length > 0);

  return groups.map((roles, index) => {
    const [{ to, role, outcome, homeOutcome }] = roles;

    return {
      from: roles.at(-1)!.from,
      to,
      role,
      company: getCompanies(roles).join(', '),
      outcome: homeOutcome ?? outcome,
      isLineDashed: groups[index + 1] === early,
    };
  });
};
