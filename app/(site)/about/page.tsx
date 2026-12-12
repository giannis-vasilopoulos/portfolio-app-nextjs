import type { Metadata } from 'next';
import type { JSX } from 'react';
import { profile } from 'content-collections';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { Section } from 'components/layout/section/Section';
import { StackSpecSheet } from 'components/signature/stack-spec-sheet/StackSpecSheet';
import { Timeline } from 'components/signature/timeline/Timeline';
import { formatBio } from 'lib/content/profile-markdown';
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

export default function AboutPage(): JSX.Element {
  return (
    <>
      <JsonLd data={profilePageJsonLd} />
      <section
        aria-label="Introduction"
        className="gap-4 px-5 pt-6 pb-12 md:px-16 md:pt-16 md:pb-24 flex flex-col"
      >
        <p className="font-mono text-mono text-fg-muted">§ About</p>
        <h1 className="font-display text-display-xl font-extrabold w-min">{profile.name}</h1>
        <p className="text-body-lg max-w-[68ch] text-pretty">{formatBio(profile)}</p>
      </section>
      <Section
        id="experience-stack"
        number={1}
        title="Experience & stack"
        className="pt-0 md:pt-0"
      >
        <div className="gap-10 lg:grid-cols-2 lg:gap-12 grid items-start">
          {profile.experience && <Timeline entries={profile.experience} />}
          <StackSpecSheet rows={profile.stack} />
        </div>
      </Section>
    </>
  );
}
