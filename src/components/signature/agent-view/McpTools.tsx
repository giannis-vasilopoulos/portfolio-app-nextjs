import type { JSX } from 'react';
import { cn } from 'lib/cn';
import { ToolRow } from './ToolRow';
import { useMcpLog } from './use-mcp-log';
import { getLogStatus } from './wire-log.utils';
import { WireLog } from './WireLog';

export const McpTools = (): JSX.Element => {
  const { exchanges, callTool } = useMcpLog();
  const tools = exchanges.flatMap(({ reply }) => reply?.result?.tools ?? []);
  const hasFailed = tools.length === 0 && getLogStatus(exchanges) === 'error';
  const isLoading = tools.length === 0 && !hasFailed;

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
            {isLoading ? 'Loading…' : `TOOLS · ${tools.length}`}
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
      {/* Below `lg` it sits under the tools, and would jump down when they arrive. */}
      <div className={cn('min-w-0', isLoading && 'max-lg:hidden')}>
        <WireLog exchanges={exchanges} />
      </div>
    </div>
  );
};
