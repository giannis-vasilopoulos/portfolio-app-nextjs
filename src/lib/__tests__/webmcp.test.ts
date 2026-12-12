import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getWebMcpTools, registerWebMcpTools } from '../webmcp';

const profile = {
  bio: 'Building for {years} years.',
  since: '2016-01',
  links: {
    website: 'https://example.com/',
    github: 'https://github.com/ada',
    linkedin: 'https://www.linkedin.com/in/ada/',
  },
};

const createModelContext = () => ({
  registerTool: vi.fn<ModelContext['registerTool']>(async () => undefined),
});

describe('getWebMcpTools', () => {
  beforeEach(() => vi.setSystemTime(new Date('2026-06-01')));
  afterEach(() => vi.useRealTimers());

  it('returns the summary with the years filled in and the contact links', async () => {
    const [summary, contact] = getWebMcpTools(profile);

    expect(await summary.execute({})).toEqual({ summary: 'Building for 10 years.' });
    expect(await contact.execute({})).toEqual(profile.links);
  });
});

describe('registerWebMcpTools', () => {
  it('registers every tool with one signal and aborts it on unregister', async () => {
    const modelContext = createModelContext();

    const unregister = registerWebMcpTools(profile, modelContext);
    await vi.waitFor(() => expect(modelContext.registerTool).toHaveBeenCalledTimes(2));

    expect(modelContext.registerTool.mock.calls.map(([tool]) => tool.name)).toEqual([
      'get_portfolio_summary',
      'get_contact_links',
    ]);
    const signal = modelContext.registerTool.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);
    unregister();
    expect(signal?.aborted).toBe(true);
  });

  it.each([
    [
      'rejects',
      (): Promise<undefined> => Promise.reject(new DOMException('dup', 'InvalidStateError')),
    ],
    [
      'throws',
      (): Promise<undefined> => {
        throw new TypeError('polyfill');
      },
    ],
  ])('swallows a registration that %s', async (_, registerTool) => {
    const modelContext = createModelContext();
    modelContext.registerTool.mockImplementation(registerTool);

    expect(() => registerWebMcpTools(profile, modelContext)).not.toThrow();
    await vi.waitFor(() => expect(modelContext.registerTool).toHaveBeenCalledTimes(2));
  });

  it('does nothing without WebMCP', () => {
    expect(() => registerWebMcpTools(profile, undefined)()).not.toThrow();
  });
});
