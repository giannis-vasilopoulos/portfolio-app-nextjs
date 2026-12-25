import { expect, it } from 'vitest';
import type { Exchange } from '../agent-view.types';
import { formatNote, formatReply, formatRequest, getLogStatus } from '../wire-log.utils';

const request = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { _meta: {} } } as const;
const pending: Exchange = { request };
const failed: Exchange = { request, ms: 30 };
const answered: Exchange = { request, ms: 12, reply: { result: {} } };
const refused: Exchange = { request, ms: 9, reply: { error: { code: -32603, message: 'boom' } } };

it.each([
  ['running', 'before the first request', []],
  ['running', 'while an earlier call is still pending', [pending, answered]],
  ['connected', 'after a result', [failed, answered]],
  ['error', 'after an error reply', [answered, refused]],
  ['error', 'after a request without a reply', [answered, failed]],
])('is %s %s', (status, _, exchanges) => {
  expect(getLogStatus(exchanges)).toBe(status);
});

it('labels each side of an exchange', () => {
  expect(formatRequest({ ...request, params: { name: 'get_cv', _meta: {} } })).toBe(
    'tools/call get_cv',
  );
  expect([pending, failed, answered].map(formatNote)).toEqual([
    'pending',
    'no valid reply',
    '12 ms',
  ]);
  expect([failed, answered, refused].map(({ reply }) => formatReply(reply))).toEqual([
    'no valid reply',
    'result',
    'error -32603 · boom',
  ]);
});
