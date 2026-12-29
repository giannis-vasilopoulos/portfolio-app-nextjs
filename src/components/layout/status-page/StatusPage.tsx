import type { JSX, ReactNode } from 'react';

interface StatusPageProps {
  readonly caption: string;
  readonly title: string;
  readonly text: string;
  readonly figure?: ReactNode;
  readonly children: ReactNode;
}

// `data-status-page` hides the shell's view controls: there is no markdown to show here.
export const StatusPage = ({
  caption,
  title,
  text,
  figure,
  children,
}: StatusPageProps): JSX.Element => (
  <section
    aria-labelledby="status-title"
    data-status-page
    className="grid items-center gap-6 px-5 pt-10 pb-16 md:px-16 md:pt-32 md:pb-40 lg:grid-cols-2 lg:gap-14"
  >
    <div className="flex flex-col gap-4">
      <p className="font-mono text-mono text-fg-muted">{caption}</p>
      <h1
        id="status-title"
        className="font-display text-display-xl font-extrabold text-balance"
      >
        {title}
      </h1>
      <p className="max-w-prose text-body text-pretty text-fg-muted">{text}</p>
      <div className="flex flex-wrap gap-5">{children}</div>
    </div>
    {figure}
  </section>
);
