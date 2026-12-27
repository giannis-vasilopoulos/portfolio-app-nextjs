import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { LOGO_DRAWINGS } from './logo-strip.constants';

interface LogoStripProps {
  readonly entries: NonNullable<Profile['experience']>;
}

export const LogoStrip = ({ entries }: LogoStripProps): JSX.Element => (
  <div className="flex flex-col gap-3 text-fg-muted">
    <p className="font-mono text-mono">Worked with</p>
    <ul
      aria-label="Companies"
      className="m-0 grid list-none grid-cols-2 gap-2 p-0"
    >
      {entries.map(({ logo, company }) => {
        if (!logo) return null;

        const { path, ...size } = LOGO_DRAWINGS[logo];

        return (
          <li
            key={logo}
            className="flex h-14 items-center justify-center border border-border-strong px-2"
          >
            <svg
              {...size}
              role="img"
              aria-label={company}
              fill="currentColor"
              className="max-w-full"
            >
              <path
                fillRule="evenodd"
                d={path}
              />
            </svg>
          </li>
        );
      })}
    </ul>
  </div>
);
