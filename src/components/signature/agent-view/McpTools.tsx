import type { JSX } from 'react';
import { ToolRow } from './ToolRow';
import { useMcpLog } from './use-mcp-log';
import { getLogStatus } from './wire-log.utils';
import { WireLog } from './WireLog';

export const McpTools = (): JSX.Element => {
  const { exchanges, callTool } = useMcpLog();
  const tools = exchanges.flatMap(({ reply }) => reply?.result?.tools ?? []);
  const hasFailed = tools.length === 0 && getLogStatus(exchanges) === 'error';

  return (
    <div className="grid items-start gap-4 p-3 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-1.5">
        {hasFailed ? (
          <p
            role="alert"
            className="text-body-sm text-danger-ink"
          >
            Couldn’t load the MCP tools.
          </p>
        ) : (
          <p className="font-mono text-mono-xs text-fg-muted">
            {tools.length > 0 ? `TOOLS · ${tools.length}` : 'Loading…'}
          </p>
        )}
        {tools.length > 0 && (
          <ul
            aria-label="MCP tools"
            className="divide-y divide-border border-y border-border"
          >
            {tools.map((tool) => (
              <ToolRow
                key={tool.name}
                tool={tool}
                isRunning={exchanges.some(
                  ({ request, ms }) => request.params.name === tool.name && ms === undefined,
                )}
                onCall={callTool}
              />
            ))}
          </ul>
        )}
      </div>
      <WireLog exchanges={exchanges} />
    </div>
  );
};
