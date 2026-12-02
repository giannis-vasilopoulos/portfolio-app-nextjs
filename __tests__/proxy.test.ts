import { fc, test } from '@fast-check/vitest';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '../proxy';

const request = (path: string, accept = 'text/html') =>
  new NextRequest(`https://giannis-vasilopoulos.com${path}`, { headers: { accept } });

describe('proxy', () => {
  it('serves markdown on / when the client asks for it', async () => {
    const response = proxy(request('/', 'text/markdown'));

    expect(response.headers.get('content-type')).toBe('text/markdown');
    expect(await response.text()).toMatch(/^# Giannis Vasilopoulos/);
  });

  it('passes HTML requests through with the agent discovery Link header', () => {
    const response = proxy(request('/'));

    expect(response.headers.get('content-type')).toBeNull();
    expect(response.headers.get('link')).toContain('rel="mcp-server-card"');
  });

  it('labels the API catalog as a linkset', () => {
    const response = proxy(request('/.well-known/api-catalog'));

    expect(response.headers.get('content-type')).toBe('application/linkset+json');
  });

  const mediaType = fc.constantFrom('text/html', 'application/json', '*/*', 'text/plain;q=0.8');
  const acceptWithMarkdown = fc
    .tuple(fc.array(mediaType), fc.array(mediaType))
    .map(([before, after]) => [...before, 'text/markdown', ...after].join(', '));

  test.prop([acceptWithMarkdown])('always serves markdown on / when Accept lists it', (accept) => {
    expect(proxy(request('/', accept)).headers.get('content-type')).toBe('text/markdown');
  });

  // Filter on the parsed pathname: `/.`, `/..` and `/%2e` all normalize to `/`.
  const offHomePath = fc
    .webPath()
    .filter((path) => path.startsWith('/') && request(path).nextUrl.pathname !== '/');

  test.prop([offHomePath])('never serves markdown off the home page', (path) => {
    expect(proxy(request(path, 'text/markdown')).headers.get('content-type')).not.toBe(
      'text/markdown',
    );
  });
});
