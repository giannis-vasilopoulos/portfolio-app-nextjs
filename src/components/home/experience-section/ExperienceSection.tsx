import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import Link from 'next/link';
import { Section } from 'components/layout/section/Section';
import { StackSpecSheet } from 'components/signature/stack-spec-sheet/StackSpecSheet';
import { Timeline } from 'components/signature/timeline/Timeline';
import { cn } from 'cn';
import { getHomeTimeline } from './experience-section.utils';
import { LogoStrip } from './LogoStrip';

interface ExperienceSectionProps extends Readonly<Pick<Profile, 'experience' | 'stack'>> {
  readonly number: number;
  readonly className?: string;
}

// Home is the short version; About shows every row.
const HOME_STACK_ROWS = 7;

export const ExperienceSection = ({
  number,
  experience,
  stack,
  className,
}: ExperienceSectionProps): JSX.Element => (
  <Section
    id="experience"
    number={number}
    title="Experience"
    titleClassName="text-display-md"
    className={cn('gap-6 md:gap-10', className)}
  >
    <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-6">
      {!!experience?.length && (
        <div className="lg:col-span-7">
          <Timeline entries={getHomeTimeline(experience)} />
        </div>
      )}
      {experience?.some(({ logo }) => logo) && (
        <div className="lg:col-span-4 lg:col-start-9">
          <LogoStrip entries={experience} />
        </div>
      )}
      <div className="flex flex-col gap-2 lg:col-span-12">
        <StackSpecSheet rows={stack.slice(0, HOME_STACK_ROWS)} />
        <Link
          href="/about"
          className="inline-flex min-h-6 gv-arrow items-center gap-1.5 self-end font-mono text-mono-sm font-normal text-brand-ink underline"
        >
          Full history and stack on About
          <svg
            viewBox="0 0 18 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="h-[0.875em] overflow-visible"
          >
            <path
              className="arrow-shaft"
              d="M2 7H15"
            />
            <path
              className="arrow-head"
              d="M10 2l5 5-5 5"
            />
          </svg>
        </Link>
      </div>
    </div>
  </Section>
);
