import type { JSX } from 'react';
import { profile } from 'content-collections';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { ContactSection } from 'components/home/contact-section/ContactSection';
import { ExperienceSection } from 'components/home/experience-section/ExperienceSection';
import { HeroSection } from 'components/home/hero-section/HeroSection';
import { ProofSection } from 'components/home/proof-section/ProofSection';
import { buildPersonJsonLd } from 'lib/seo/json-ld';
import { siteUrl } from 'lib/site';

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: profile.name,
  url: siteUrl.href,
  author: buildPersonJsonLd(profile),
};

// Title and description come from the root layout's defaults (name, headline).
export default function HomePage(): JSX.Element {
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <HeroSection
        name={profile.name}
        role={profile.role}
        since={profile.since}
        headline={profile.headline}
        headlineHighlight={profile.headlineHighlight}
        availability={profile.availability}
      />
      <ProofSection metrics={profile.metrics} />
      {/* The canvas adds top padding only after a bordered band; here Proof's bottom padding is the gap. */}
      <ExperienceSection
        number={1}
        className="pt-0 md:pt-0"
        experience={profile.experience}
        stack={profile.stack}
      />
      <ContactSection
        number={2}
        email={profile.email}
        contactNote={profile.contactNote}
        links={profile.links}
        calLink={profile.calLink}
      />
    </>
  );
}
