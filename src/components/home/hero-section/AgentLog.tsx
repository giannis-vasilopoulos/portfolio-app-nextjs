import type { CSSProperties, JSX } from 'react';

interface AgentLogProps {
  readonly toolNames: readonly string[];
}

const getTypingStyle = (index: number, text: string): CSSProperties => ({
  '--n': String(index),
  '--chars': String(text.length),
});

export const AgentLog = ({ toolNames }: AgentLogProps): JSX.Element => {
  const lines = [
    { request: 'GET /llms.txt', status: '200' },
    { request: `tools/list → ${toolNames.join(' · ')}`, status: 'ok' },
  ];

  return (
    <figure className="gv-drafting flex flex-col gap-2 lg:col-span-5">
      <div className="border-[1.5px] border-title-block-border bg-code-bg font-mono text-mono-sm leading-normal font-normal md:text-[0.8125rem]">
        <p className="border-b border-border px-3 py-2 text-body-sm text-fg-muted">
          AGENT LOG · this site
        </p>
        <ol className="divide-y divide-dashed divide-border px-3 pt-1 pb-2">
          {lines.map(({ request, status }, index) => (
            <li
              key={request}
              style={getTypingStyle(index, request)}
              className="log-line grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 py-1.5"
            >
              <span className="text-fg-muted">
                agent <span aria-hidden="true">▸</span>
              </span>
              <span className="wrap-anywhere">{request}</span>
              <span className="text-success-ink">{status}</span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption>Fig. 0 — what an agent sees (sample lines)</figcaption>
    </figure>
  );
};
