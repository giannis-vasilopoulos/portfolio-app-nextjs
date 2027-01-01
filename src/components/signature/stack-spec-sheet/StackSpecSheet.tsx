import type { JSX } from 'react';
import { cn } from 'lib/cn';

interface StackRow {
  readonly group: string;
  readonly items: readonly string[];
  readonly depth?: string;
}

interface StackSpecSheetProps {
  readonly rows: readonly StackRow[];
}

const frameClasses = 'border-[1.5px] border-title-block-border bg-title-block-bg';

// A list below 36rem of container width, depth under the items to 48rem (About), its own column above (gvc/10).
export const StackSpecSheet = ({ rows }: StackSpecSheetProps): JSX.Element => (
  <div className="@container">
    <table className={cn('hidden w-full border-collapse @xl:table', frameClasses)}>
      <caption className="caption-top pb-2 text-left font-mono text-mono-sm text-fg-muted">
        SHEET · STACK
      </caption>
      <tbody>
        {rows.map(({ group, items, depth }) => (
          <tr
            key={group}
            className="border-t border-border"
          >
            <th
              scope="row"
              className="w-[170px] px-3 py-2 text-left font-mono text-mono-sm font-normal whitespace-nowrap text-fg-muted"
            >
              {group}
            </th>
            <td className="px-3 py-2 text-body-sm">
              {items.join(' · ')}
              {depth && (
                <span className="block font-mono text-mono-sm text-brand-ink @3xl:hidden">
                  {depth}
                </span>
              )}
            </td>
            <td className="hidden px-3 py-2 text-right font-mono text-mono-sm whitespace-nowrap text-brand-ink @3xl:table-cell">
              {depth}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className={cn('@xl:hidden', frameClasses)}>
      <p className="px-3 py-2 font-mono text-mono-xs text-fg-muted">SHEET · STACK</p>
      <dl className="m-0">
        {rows.map(({ group, items, depth }) => (
          <div
            key={group}
            className="flex flex-col gap-0.5 border-t border-border px-3 py-2"
          >
            <dt className="font-mono text-mono-xs text-fg-muted">{group}</dt>
            <dd className="m-0 text-body-sm wrap-anywhere">{items.join(' · ')}</dd>
            {depth && <dd className="m-0 font-mono text-mono-sm text-brand-ink">{depth}</dd>}
          </div>
        ))}
      </dl>
    </div>
  </div>
);
