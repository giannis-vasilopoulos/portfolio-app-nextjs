import { fc, test } from '@fast-check/vitest';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '../proxy';

const request = (path: string, accept = 'text/html') =>
  new NextRequest(`https://giannis-vasilopoulos.com${path}`, { headers: { accept } });

const MARKDOWN = 'text/markdown; charset=utf-8';
const CASE_STUDY_PATH = '/work/agent-readable-portfolio';

describe('proxy', () => {
  it.each(['/', '/about'])('serves markdown on %s when the client asks for it', async (path) => {
    const response = proxy(request(path, 'text/markdown'));

    expect(response.headers.get('content-type')).toBe(MARKDOWN);
    expect(response.headers.get('vary')).toBe('Accept');
    expect(await response.text()).toMatch(/^# Giannis Vasilopoulos/);
  });

  it('serves the case study as markdown on its own path', async () => {
    const response = proxy(request(CASE_STUDY_PATH, 'text/markdown'));

    expect(response.headers.get('content-type')).toBe(MARKDOWN);
    expect(await response.text()).toMatch(/^# An agent-readable portfolio\n/);
  });

  it.each(['svenskafans-rebuild', 'nope'])(
    'serves no markdown for the draft or unknown slug "%s"',
    (slug) => {
      const response = proxy(request(`/work/${slug}`, 'text/markdown'));

      expect(response.headers.get('content-type')).toBeNull();
    },
  );

  it('passes HTML requests through with the agent discovery Link header', () => {
    const response = proxy(request('/'));

    expect(response.headers.get('content-type')).toBeNull();
    expect(response.headers.get('link')).toContain('rel="mcp-server-card"');
  });

  it('labels the API catalog as a linkset', () => {
    const response = proxy(request('/.well-known/api-catalog'));

    expect(response.headers.get('content-type')).toMatch(/^application\/linkset\+json;/);
  });

  const mediaType = fc.constantFrom('text/html', 'application/json', '*/*', 'text/plain;q=0.8');
  const acceptWithMarkdown = fc
    .tuple(fc.array(mediaType), fc.array(mediaType))
    .map(([before, after]) => [...before, 'text/markdown', ...after].join(', '));

  test.prop([acceptWithMarkdown])('always serves markdown on / when Accept lists it', (accept) => {
    expect(proxy(request('/', accept)).headers.get('content-type')).toBe(MARKDOWN);
  });

  // Filter on the parsed pathname: `/.`, `/..` and `/%2e` all normalize to `/`.
  const otherPath = fc
    .webPath()
    .filter(
      (path) =>
        path.startsWith('/') &&
        !['/', '/about', CASE_STUDY_PATH].includes(request(path).nextUrl.pathname),
    );

  test.prop([otherPath])('never serves markdown on any other path', (path) => {
    expect(proxy(request(path, 'text/markdown')).headers.get('content-type')).not.toBe(MARKDOWN);
  });
});
