import type { Metadata } from 'next';
import type { JSX } from 'react';
import { profile } from 'content-collections';
import { CvDownload } from 'components/common/cv-download/CvDownload';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { ScrollRuler } from 'components/layout/scroll-ruler/ScrollRuler';
import { Section } from 'components/layout/section/Section';
import { StackSpecSheet } from 'components/signature/stack-spec-sheet/StackSpecSheet';
import { Timeline } from 'components/signature/timeline/Timeline';
import { cn } from 'cn';
import { formatMonth } from 'lib/content/format-month';
import { formatBio } from 'lib/content/profile-markdown';
import { getSectionTimelineStyle, sectionTimelineClass } from 'lib/section-timeline';
import { buildPersonJsonLd } from 'lib/seo/json-ld';

export const metadata: Metadata = {
  title: 'About',
  description: `Bio, experience and stack of ${profile.name}, ${profile.role}.`,
};

const profilePageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: buildPersonJsonLd(profile),
};

// Introduction, Experience & stack
const RULER_SECTIONS = [0, 1];

export default function AboutPage(): JSX.Element {
  return (
    <>
      <JsonLd data={profilePageJsonLd} />
      <ScrollRuler sections={RULER_SECTIONS}>
        <section
          aria-label="Introduction"
          style={getSectionTimelineStyle(0)}
          className={cn(
            'flex flex-col gap-4 px-5 pt-6 pb-12 md:px-16 md:pt-16 md:pb-24',
            sectionTimelineClass,
          )}
        >
          <p className="font-mono text-mono text-fg-muted">§ About</p>
          <h1 className="w-min font-display text-display-xl font-extrabold">{profile.name}</h1>
          <p className="max-w-[68ch] text-body-lg text-pretty">{formatBio(profile)}</p>
          <div className="flex flex-col items-start gap-1.5">
            <CvDownload className="px-4" />
            <p className="font-mono text-mono-sm font-normal text-fg-muted">
              Updated {formatMonth(profile.cv.updated)} · {profile.cv.size}
            </p>
          </div>
        </section>
        <Section
          id="experience-stack"
          number={1}
          title="Experience & stack"
          className="pt-0 md:pt-0"
        >
          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
            {profile.experience && <Timeline entries={profile.experience} />}
            <StackSpecSheet rows={profile.stack} />
          </div>
        </Section>
      </ScrollRuler>
    </>
  );
}
