import { describe, expect, it } from 'vitest';
import { buildAiClients } from '../add-to-ai.utils';

const mcpUrl = 'https://ada.example.com/api/mcp';

describe('buildAiClients', () => {
  it.each(buildAiClients(mcpUrl))('gives $name the server URL to copy', ({ code }) => {
    expect(code).toContain(mcpUrl);
  });

  it('gives Cursor a config that parses', () => {
    const cursor = buildAiClients(mcpUrl).find(({ name }) => name === 'Cursor');
    expect(JSON.parse(cursor?.code ?? '')).toEqual({ mcpServers: { giannis: { url: mcpUrl } } });
  });
});
