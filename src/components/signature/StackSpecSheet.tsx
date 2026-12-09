import type { JSX } from 'react';
import { cn } from 'cn';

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
    <table className={cn('@xl:table hidden w-full border-collapse', frameClasses)}>
      <caption className="pb-2 font-mono text-mono-sm text-fg-muted caption-top text-left">
        SHEET · STACK
      </caption>
      <tbody>
        {rows.map(({ group, items, depth }) => (
          <tr
            key={group}
            className="border-border border-t"
          >
            <th
              scope="row"
              className="px-3 py-2 font-mono text-mono-sm font-normal text-fg-muted w-[170px] text-left whitespace-nowrap"
            >
              {group}
            </th>
            <td className="px-3 py-2 text-body-sm">
              {items.join(' · ')}
              {depth && (
                <span className="font-mono text-mono-sm text-brand-ink @3xl:hidden block">
                  {depth}
                </span>
              )}
            </td>
            <td className="px-3 py-2 font-mono text-mono-sm text-brand-ink @3xl:table-cell hidden text-right whitespace-nowrap">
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
            className="gap-0.5 border-border px-3 py-2 flex flex-col border-t"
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
