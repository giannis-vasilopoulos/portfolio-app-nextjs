// 24×24 paths for `Icon`.
export const HUMAN_ICON_PATH =
  'M12 4.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M5 20c1-4 4-6 7-6s6 2 7 6';
export const AGENT_ICON_PATH =
  'M6 7h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM12 3v4M9 12v2M15 12v2';

export const VIEWS = [
  {
    label: 'Human',
    caption: 'The page for people',
    isAgentView: false,
    icon: HUMAN_ICON_PATH,
  },
  {
    label: 'Agent',
    caption: 'What AI tools read',
    isAgentView: true,
    icon: AGENT_ICON_PATH,
  },
] as const;
