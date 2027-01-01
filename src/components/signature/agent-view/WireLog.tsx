import { Fragment, type JSX } from 'react';
import { cn } from 'lib/cn';
import type { Exchange } from './agent-view.types';
import { formatNote, formatReply, formatRequest, getLogStatus } from './wire-log.utils';
import { WireFrame } from './WireFrame';

interface WireLogProps {
  readonly exchanges: readonly Exchange[];
}

export const WireLog = ({ exchanges }: WireLogProps): JSX.Element => {
  const status = getLogStatus(exchanges);
  const last = exchanges.at(-1);

  return (
    <section
      aria-label="Wire log"
      className="min-w-0 border-[1.5px] border-title-block-border bg-code-bg font-mono text-mono-sm font-normal"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-title-block-bg p-2">
        <span className="text-mono-xs text-fg-muted">WIRE LOG · /api/mcp · JSON-RPC</span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              'size-2.5 rounded-full',
              status === 'error' ? 'bg-status-error' : 'bg-status-online',
            )}
          />
          {status}
        </span>
      </div>
      <ol className="divide-y divide-border">
        {exchanges.map((exchange) => {
          const { request, reply } = exchange;

          return (
            <Fragment key={request.id}>
              <WireFrame
                direction="sent"
                label={formatRequest(request)}
                payload={request}
                note={formatNote(exchange)}
              />
              {reply && (
                <WireFrame
                  direction="received"
                  label={formatReply(reply)}
                  payload={reply}
                  isError={!!reply.error}
                />
              )}
            </Fragment>
          );
        })}
      </ol>
      {/* Not on the list: opening a frame there would read its whole payload out. */}
      <output className="sr-only">
        {last &&
          status !== 'running' &&
          `${formatRequest(last.request)}: ${formatReply(last.reply)}`}
      </output>
    </section>
  );
};
