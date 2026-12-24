// UTC, so a date-only string keeps its month in every time zone.
const monthFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatMonth = (isoDate: string): string => monthFormat.format(new Date(isoDate));
