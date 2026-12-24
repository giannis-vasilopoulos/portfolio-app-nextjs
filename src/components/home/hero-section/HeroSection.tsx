import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import Link from 'next/link';
import { AvailabilityStatus } from 'components/common/availability-status/AvailabilityStatus';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'cn';
import { getSectionTimelineStyle, sectionTimelineClass } from 'lib/section-timeline';
import { splitAround } from './hero-section.utils';

type HeroSectionProps = Readonly<
  Pick<Profile, 'name' | 'role' | 'since' | 'headline' | 'headlineHighlight' | 'availability'>
>;

const ctaClasses = 'max-md:w-full max-md:justify-between';

export const HeroSection = ({
  name,
  role,
  since,
  headline,
  headlineHighlight,
  availability,
}: HeroSectionProps): JSX.Element => {
  const headlineParts = splitAround(headline, headlineHighlight);

  return (
    <section
      aria-labelledby="hero-title"
      style={getSectionTimelineStyle(0)}
      className={cn(
        'px-5 pt-6 pb-10 md:px-16 md:pt-16 md:pb-20 lg:grid lg:grid-cols-12 lg:gap-x-6',
        sectionTimelineClass,
      )}
    >
      <div className="flex flex-col gap-5 md:gap-6 lg:col-span-7">
        <p className="font-mono text-mono text-fg-muted">
          Fig. 0 — {role} · since {since.slice(0, 4)}
        </p>
        {/* Audit: at the 50px minimum the name overflows a 320px viewport. */}
        <h1
          id="hero-title"
          className="w-min font-display text-display-2xl text-[length:min(var(--text-display-2xl),13.5vw)]"
        >
          {name}
        </h1>
        <p className="max-w-[30ch] font-display text-heading-md text-balance">
          {headlineParts ? (
            <>
              {headlineParts[0]}
              <span className="text-brand-ink">{headlineHighlight}</span>
              {headlineParts[1]}
            </>
          ) : (
            headline
          )}
        </p>
        {/* The canvas puts availability above the CTAs at 390 and below them at 1440. */}
        <div className="flex flex-col gap-2 max-md:order-1 md:flex-row">
          <a
            href="#contact"
            className={cn(buttonVariants({ size: 'lg' }), ctaClasses)}
          >
            Get in touch
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <Link
            href="/about"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), ctaClasses)}
          >
            About
          </Link>
        </div>
        {availability && <AvailabilityStatus {...availability} />}
      </div>
    </section>
  );
};
