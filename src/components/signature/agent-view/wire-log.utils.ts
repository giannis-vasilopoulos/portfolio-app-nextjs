import type { Exchange, McpReply, McpRequest } from './agent-view.types';

const NO_REPLY = 'no valid reply';

export const formatRequest = ({ method, params }: McpRequest): string =>
  [method, params.name].filter(Boolean).join(' ');

export const formatReply = (reply: McpReply | undefined): string => {
  if (!reply) return NO_REPLY;

  const { error, result } = reply;

  if (error) return `error ${error.code} · ${error.message}`;

  return result?.tools ? `result · ${result.tools.length} tools` : 'result';
};

export const formatNote = ({ ms, reply }: Exchange): string => {
  if (ms === undefined) return 'pending';

  return reply ? `${ms} ms` : NO_REPLY;
};

export const getLogStatus = (exchanges: readonly Exchange[]): 'running' | 'connected' | 'error' => {
  const last = exchanges.at(-1);

  if (!last || exchanges.some(({ ms }) => ms === undefined)) return 'running';

  return last.reply?.result ? 'connected' : 'error';
};
