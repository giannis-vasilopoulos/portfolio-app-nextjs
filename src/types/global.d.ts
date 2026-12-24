export {};

// Lets `style` set CSS custom properties that a class reads (CLAUDE.md styling rule).
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | undefined;
  }
}

declare global {
  interface ModelContextTool {
    readonly name: string;
    readonly title?: string;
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
