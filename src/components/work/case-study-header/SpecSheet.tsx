import type { JSX } from 'react';
import type { SpecRow } from 'lib/content/case-study-spec';

interface SpecSheetProps {
  readonly rows: readonly SpecRow[];
}

// The caption sits inside the frame on phones and above it from `md` (canvas), so each part draws its own border.
export const SpecSheet = ({ rows }: SpecSheetProps): JSX.Element => (
  <div>
    <p className="border-[1.5px] border-b-0 border-title-block-border bg-title-block-bg px-3 py-2 font-mono text-mono-xs text-fg-muted md:border-0 md:bg-transparent md:px-0 md:pt-0 md:text-mono-sm md:font-normal">
      SHEET 1 · SPEC
    </p>
    <dl className="border-[1.5px] border-t-0 border-title-block-border bg-title-block-bg md:border-t-[1.5px]">
      {rows.map(({ label, value }) => (
        <div
          key={label}
          className="border-t border-border px-3 py-2 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:p-0 md:first:border-t-0"
        >
          <dt className="font-mono text-mono-xs text-fg-muted md:px-3 md:py-2 md:text-mono-sm md:font-normal">
            {label}
          </dt>
          <dd className="mt-0.5 text-body-sm wrap-anywhere md:mt-0 md:border-l md:border-border md:px-3 md:py-2">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);
