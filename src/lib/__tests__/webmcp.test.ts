import { describe, expect, it, vi } from 'vitest';
import { registerWebMcpTools } from '../webmcp';

const tools = [
  { name: 'get_a', title: 'Get A', description: 'Returns A.', result: { a: 1 } },
  { name: 'get_b', title: 'Get B', description: 'Returns B.', result: { b: 2 } },
];

const createModelContext = () => ({
  registerTool: vi.fn<ModelContext['registerTool']>(async () => undefined),
});

describe('registerWebMcpTools', () => {
  it('registers every tool as read-only, returning its result', async () => {
    const modelContext = createModelContext();

    registerWebMcpTools(tools, modelContext);
    await vi.waitFor(() => expect(modelContext.registerTool).toHaveBeenCalledTimes(2));

    const registered = modelContext.registerTool.mock.calls.map(([tool]) => tool);
    expect(registered).toMatchObject(
      tools.map(({ name, title, description }) => ({
        name,
        title,
        description,
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
      })),
    );
    expect(registered.map(({ execute }) => execute({}))).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('aborts the shared signal on unregister', async () => {
    const modelContext = createModelContext();

    const unregister = registerWebMcpTools(tools, modelContext);
    await vi.waitFor(() => expect(modelContext.registerTool).toHaveBeenCalledTimes(2));

    const [first, second] = modelContext.registerTool.mock.calls.map(
      ([, options]) => options?.signal,
    );
    expect(second).toBe(first);
    expect(first?.aborted).toBe(false);
    unregister();
    expect(first?.aborted).toBe(true);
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

    expect(() => registerWebMcpTools(tools, modelContext)).not.toThrow();
    await vi.waitFor(() => expect(modelContext.registerTool).toHaveBeenCalledTimes(2));
  });

  it('does nothing without WebMCP', () => {
    expect(() => registerWebMcpTools(tools, undefined)()).not.toThrow();
  });
});
