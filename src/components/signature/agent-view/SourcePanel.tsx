import { useEffect, useState, type JSX } from 'react';

interface SourcePanelProps {
  readonly label: string;
  readonly origin: string;
  readonly path: string;
  readonly load: (path: string) => Promise<string>;
}

export const SourcePanel = ({ label, origin, path, load }: SourcePanelProps): JSX.Element => {
  const [text, setText] = useState<string>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    load(path).then(setText, () => setHasFailed(true));
  }, [load, path]);

  return (
    <>
      <div className="p-3">
        {text === undefined && !hasFailed && (
          <p className="font-mono text-mono-sm font-normal text-fg-muted">Loading…</p>
        )}
        {hasFailed && (
          <p
            role="alert"
            className="text-body-sm text-danger-ink"
          >
            Couldn’t load the {label} for this page.
          </p>
        )}
        {text !== undefined && (
          <pre className="border border-border bg-code-bg px-3 py-2 font-mono text-mono-sm leading-[1.6] font-normal wrap-anywhere whitespace-pre-wrap text-code-fg">
            <code>{text}</code>
          </pre>
        )}
      </div>
      <p className="border-t border-dashed border-border px-2.5 py-2 font-mono text-mono-xs text-fg-muted">
        {origin}
      </p>
    </>
  );
};
