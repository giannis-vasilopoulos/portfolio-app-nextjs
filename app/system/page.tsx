import type { Metadata } from 'next';
import type { JSX } from 'react';

// Preview of the design system tokens until the real /system page ships (roadmap phase 7).
export const metadata: Metadata = {
  title: 'Design System',
  description:
    "The design system behind Giannis Vasilopoulos's portfolio: type families and colour ramps.",
  robots: { index: false, follow: false },
};

const steps = {
  neutral: [0, 50, 100, 200, 300, 400, 500, 600, 700, 750, 800, 850, 900, 950, 1000],
  paper: [0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000],
  brand: [50, 100, 200, 300, 400, 450, 500, 600, 650, 700, 800, 900, 950],
};

const ramps = Object.entries(steps).map(([name, ramp]) => ({
  name,
  swatches: ramp.map((step) => ({ step, style: { background: `var(--color-${name}-${step})` } })),
}));

export default function SystemPage(): JSX.Element {
  return (
    <main className="max-w-7xl space-y-16 px-4 py-16 sm:px-8 mx-auto">
      <header className="space-y-4">
        <p className="font-mono text-mono-sm text-fg-muted">§ System — /system</p>
        <h1 className="font-display text-display-xl">Design System</h1>
        <p className="max-w-prose text-body-lg text-fg-muted">
          Token preview. The full design system page ships later.
        </p>
      </header>

      <section
        aria-labelledby="type"
        className="space-y-4"
      >
        <h2
          id="type"
          className="font-display text-heading-lg"
        >
          Type
        </h2>
        <p className="font-display text-display-md">Bricolage Grotesque — display</p>
        <p className="text-body-lg">IBM Plex Sans — body and UI copy</p>
        <p className="font-mono text-mono-lg">IBM Plex Mono — code and labels</p>
        <p className="font-mono text-mono text-fg-muted italic">IBM Plex Mono italic — captions</p>
      </section>

      <section
        aria-labelledby="colour"
        className="space-y-6"
      >
        <h2
          id="colour"
          className="font-display text-heading-lg"
        >
          Colour
        </h2>
        {ramps.map(({ name, swatches }) => (
          <div
            key={name}
            className="space-y-2"
          >
            <h3 className="font-mono text-mono-sm text-fg-muted">--color-{name}-*</h3>
            <ul className="gap-2 sm:grid-cols-8 lg:grid-cols-15 grid grid-cols-5">
              {swatches.map(({ step, style }) => (
                <li
                  key={step}
                  className="space-y-1"
                >
                  <div
                    className="h-12 rounded border-border border"
                    style={style}
                  />
                  <span className="font-mono text-mono-xs text-fg-muted">{step}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
