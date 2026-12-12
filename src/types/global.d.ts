export {};

declare global {
  interface ModelContextTool {
    readonly name: string;
    readonly description: string;
    readonly inputSchema?: object;
    readonly annotations?: { readonly readOnlyHint?: boolean };
    readonly execute: (input: object) => unknown;
  }

  interface ModelContext {
    registerTool: (
      tool: ModelContextTool,
      options?: { readonly signal?: AbortSignal },
    ) => Promise<undefined>;
  }

  interface Document {
    readonly modelContext?: ModelContext;
  }
}
