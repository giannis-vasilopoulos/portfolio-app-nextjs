import type { AgentTool } from 'lib/agent/tools';

const NO_INPUT = { type: 'object', properties: {} } as const;

// Returns the unregister function; a no-op where the browser has no WebMCP.
export const registerWebMcpTools = (
  tools: readonly AgentTool[],
  modelContext = globalThis.document?.modelContext,
): (() => void) => {
  if (!modelContext) return () => {};

  const controller = new AbortController();

  tools.forEach(({ result, ...tool }) => {
    // Progressive enhancement: a refusal, even a polyfill's sync throw, must not break the root layout.
    Promise.resolve()
      .then(() =>
        modelContext.registerTool(
          {
            ...tool,
            inputSchema: NO_INPUT,
            annotations: { readOnlyHint: true },
            execute: () => result,
          },
          { signal: controller.signal },
        ),
      )
      .catch(() => {});
  });

  return () => controller.abort();
};
