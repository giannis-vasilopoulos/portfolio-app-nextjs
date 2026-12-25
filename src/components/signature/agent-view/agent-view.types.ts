import type { AgentTool } from 'lib/agent/tools';

export type McpTool = Pick<AgentTool, 'name' | 'description'>;

export interface McpRequest {
  readonly jsonrpc: '2.0';
  readonly id: number;
  readonly method: string;
  readonly params: { readonly name?: string; readonly _meta: object };
}

export interface McpReply {
  readonly result?: { readonly tools?: readonly McpTool[] };
  readonly error?: { readonly code: number; readonly message: string };
}

// No `ms` yet: pending. `ms` without a reply: the request failed.
export interface Exchange {
  readonly request: McpRequest;
  readonly reply?: McpReply | undefined;
  readonly ms?: number;
}
