import { Children, isValidElement, type ComponentProps, type JSX } from 'react';
import { MDXContent } from '@content-collections/mdx/react';
import type { CaseStudy } from 'content-collections';
import { buildHeadingId } from './case-study-body.utils';

interface CaseStudyBodyProps {
  readonly mdx: CaseStudy['mdx'];
}

const FOOTNOTES_HEADING_ID = 'footnote-label';

const Heading = ({ id, children }: ComponentProps<'h2'>): JSX.Element => {
  // remark-gfm generates this heading with the text "Footnotes".
  if (id === FOOTNOTES_HEADING_ID) {
    return (
      <h2
        id={id}
        className="mb-2 font-mono text-mono font-medium text-fg-muted"
      >
        Notes
      </h2>
    );
  }

  // Plain text only: a unit test checks the headings of every study.
  return (
    <div className="mt-9 flex flex-col gap-3 [counter-increment:section] first:mt-0 md:mt-16">
      <p className="font-mono text-mono text-fg-muted before:content-['§_'_counter(section,decimal-leading-zero)]" />
      <h2
        id={typeof children === 'string' ? buildHeadingId(children) : undefined}
        className="font-display text-heading-lg text-balance"
      >
        {children}
      </h2>
    </div>
  );
};

const Paragraph = (props: ComponentProps<'p'>): JSX.Element => (
  <p
    {...props}
    className="max-w-prose text-pretty"
  />
);

// Each item opens with a bold phrase, which becomes the card's title.
const CardList = (props: ComponentProps<'ul'>): JSX.Element => (
  <ul
    {...props}
    className="grid gap-4 md:grid-cols-2 [&>li]:min-w-0 [&>li]:border-[1.5px] [&>li]:border-title-block-border [&>li]:bg-title-block-bg [&>li]:p-3 md:[&>li]:p-4 [&>li>strong:first-child]:text-heading-sm"
  />
);

const Strong = (props: ComponentProps<'strong'>): JSX.Element => (
  <strong
    {...props}
    className="font-semibold"
  />
);

const InlineCode = (props: ComponentProps<'code'>): JSX.Element => (
  <code
    {...props}
    className="rounded-xs bg-code-bg px-1 py-0.5 text-[0.875em] wrap-anywhere text-code-fg"
  />
);

const Anchor = ({ children, ...props }: ComponentProps<'a'>): JSX.Element => (
  <a
    {...props}
    className="text-brand-ink underline underline-offset-4"
  >
    {/* iOS can draw remark-gfm's ↩ as an emoji. */}
    {'data-footnote-backref' in props ? '↑' : children}
  </a>
);

const FootnoteMarker = (props: ComponentProps<'sup'>): JSX.Element => (
  <sup
    {...props}
    className="font-mono text-mono-sm font-normal [&_a]:px-0.5 [&_a]:text-footnote-marker [&_a]:no-underline"
  />
);

const Table = (props: ComponentProps<'table'>): JSX.Element => (
  // Not a region: a page has several tables, and landmarks with the same name can't be told apart.
  <figure
    aria-label="Table, scrolls sideways on small screens"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users scroll it with the arrow keys
    tabIndex={0}
    className="overflow-x-auto border-[1.5px] border-title-block-border bg-title-block-bg"
  >
    <table
      {...props}
      className="w-full border-collapse text-left text-body-sm"
    />
  </figure>
);

const ColumnHeader = (props: ComponentProps<'th'>): JSX.Element => (
  <th
    {...props}
    scope="col"
    className="px-3 py-2 font-mono text-mono-sm font-normal text-fg-muted"
  />
);

const Cell = (props: ComponentProps<'td'>): JSX.Element => (
  <td
    {...props}
    className="min-w-28 border-t border-border p-3 align-top"
  />
);

// Markdown has no row headers, so the first cell of a body row becomes one.
const Row = ({ children, ...props }: ComponentProps<'tr'>): JSX.Element => {
  const [first, ...rest] = Children.toArray(children);

  if (!isValidElement<ComponentProps<'td'>>(first) || first.type !== Cell) {
    return <tr {...props}>{children}</tr>;
  }

  return (
    <tr {...props}>
      <th
        scope="row"
        className="min-w-28 border-t border-border p-3 align-top font-semibold"
      >
        {first.props.children}
      </th>
      {rest}
    </tr>
  );
};

const Notes = (props: ComponentProps<'section'>): JSX.Element => (
  <section
    {...props}
    aria-labelledby={FOOTNOTES_HEADING_ID}
    className="mt-9 max-w-prose border-t border-dashed border-border pt-3 md:mt-16 [&_[data-footnote-backref]]:px-1.5 [&_[data-footnote-backref]]:py-0.5 [&_a]:text-footnote-marker [&_li]:footnote-target [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-6 [&_ol]:font-mono [&_ol]:text-mono [&_ol]:text-fg-muted [&_p]:max-w-none"
  />
);

const mdxComponents = {
  h2: Heading,
  p: Paragraph,
  ul: CardList,
  strong: Strong,
  code: InlineCode,
  a: Anchor,
  sup: FootnoteMarker,
  table: Table,
  tr: Row,
  th: ColumnHeader,
  td: Cell,
  section: Notes,
};

export const CaseStudyBody = ({ mdx }: CaseStudyBodyProps): JSX.Element => (
  // Every jump target (section, note, marker) stops clear of the sticky header.
  <div className="flex flex-col gap-5 px-5 pb-14 text-body [counter-reset:section] md:gap-8 md:px-16 md:pb-24 [&_[id]]:scroll-mt-[calc(var(--header-height)+1.5rem)]">
    <MDXContent
      code={mdx}
      components={mdxComponents}
    />
  </div>
);
