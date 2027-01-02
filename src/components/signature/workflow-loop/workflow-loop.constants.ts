export const SETUPS = [
  { key: 'solo', label: 'Solo', column: '@4xl:col-start-1' },
  { key: 'team', label: 'In a team', column: '@4xl:col-start-3' },
] as const;

// The rail and the open panel draw one line together.
export const SPINE_CLASS =
  'gv-spine absolute -translate-x-1/2 border-l-[2.5px] border-line @4xl:border-l-3';
