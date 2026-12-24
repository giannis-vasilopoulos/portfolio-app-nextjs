import type { JSX } from 'react';

interface CodePreviewProps {
  readonly label: string;
  readonly code: string;
}

// For stories of components that render nothing visible: shows what they output instead.
export const CodePreview = ({ label, code }: CodePreviewProps): JSX.Element => (
  <figure className="m-0 grid gap-2">
    <figcaption className="font-mono text-mono-sm text-fg-muted">{label}</figcaption>
    <pre className="m-0 rounded-lg border border-border bg-surface p-4 font-mono text-mono wrap-anywhere whitespace-pre-wrap text-fg">
      <code>{code}</code>
    </pre>
  </figure>
);
