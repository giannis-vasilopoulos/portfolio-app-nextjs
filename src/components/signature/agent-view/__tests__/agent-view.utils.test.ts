import { afterEach, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { fetchMarkdown } from '../agent-view.utils';

const mockFetch = (body: string, init: ResponseInit): Mock<typeof fetch> => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(body, init));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

it('asks the page itself for markdown', async () => {
  const fetchMock = mockFetch('# Ada', {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });

  await expect(fetchMarkdown('/about')).resolves.toBe('# Ada');
  expect(fetchMock).toHaveBeenCalledWith('/about', { headers: { Accept: 'text/markdown' } });
});

it.each([
  ['an HTML answer', 200, 'text/html; charset=utf-8'],
  ['a server error', 500, 'text/markdown'],
])('rejects %s', async (_, status, type) => {
  mockFetch('<html>', { status, headers: { 'content-type': type } });

  await expect(fetchMarkdown('/system')).rejects.toThrow('No markdown at /system');
});
