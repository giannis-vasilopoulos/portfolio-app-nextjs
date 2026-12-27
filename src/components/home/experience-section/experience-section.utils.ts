import type { ComponentProps } from 'react';
import type { Profile } from 'content-collections';
import type { Timeline } from 'components/signature/timeline/Timeline';

// Home is the short version: one entry per logo company, spanning all its roles, plus the first job.
export const getHomeTimeline = (
  experience: Readonly<NonNullable<Profile['experience']>>,
): ComponentProps<typeof Timeline>['entries'] => {
  const newestRoles = experience.filter(
    ({ company }, index) => company !== experience[index - 1]?.company,
  );
  const shown = newestRoles.filter((entry) => entry.logo ?? entry === newestRoles.at(-1));

  return shown.map((newest, index) => {
    const { to, role, company, outcome } = newest;
    const first = experience.findLast((entry) => entry.company === company) ?? newest;

    return {
      from: first.from,
      to,
      role: first.role === role ? role : `${first.role} → ${role}`,
      company,
      outcome,
      hasSkippedRoles: newestRoles[newestRoles.indexOf(newest) + 1] !== shown[index + 1],
    };
  });
};
