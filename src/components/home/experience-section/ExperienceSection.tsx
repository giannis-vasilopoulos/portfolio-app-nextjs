import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import Link from 'next/link';
import { Section } from 'components/layout/section/Section';
import { StackSpecSheet } from 'components/signature/stack-spec-sheet/StackSpecSheet';
import { Timeline } from 'components/signature/timeline/Timeline';
import { cn } from 'cn';

interface ExperienceSectionProps extends Readonly<Pick<Profile, 'experience' | 'stack'>> {
  readonly number: number;
  readonly className?: string;
}

// Home shows a compact sheet; About shows every row.
const HOME_STACK_ROWS = 6;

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
    <div className="gap-y-10 lg:grid-cols-12 lg:gap-x-6 grid">
      {!!experience?.length && (
        <div className="lg:col-span-7">
          <Timeline entries={experience} />
        </div>
      )}
      <div className="gap-2 lg:col-span-12 flex flex-col">
        <StackSpecSheet rows={stack.slice(0, HOME_STACK_ROWS)} />
        <Link
          href="/about"
          className="min-h-6 font-mono text-mono-sm font-normal text-brand-ink inline-flex items-center self-end underline"
        >
          Full stack on About<span aria-hidden="true">&nbsp;→</span>
        </Link>
      </div>
    </div>
  </Section>
);
