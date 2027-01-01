import type { JSX } from 'react';
import { profile } from 'content-collections';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { AgentsSection } from 'components/home/agents-section/AgentsSection';
import { ContactSection } from 'components/home/contact-section/ContactSection';
import { ExperienceSection } from 'components/home/experience-section/ExperienceSection';
import { HeroSection } from 'components/home/hero-section/HeroSection';
import { ProofSection } from 'components/home/proof-section/ProofSection';
import { SelectedWorkSection } from 'components/home/selected-work-section/SelectedWorkSection';
import { ScrollRuler } from 'components/layout/scroll-ruler/ScrollRuler';
import { getAgentTools } from 'lib/agent/tools';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { buildPersonJsonLd } from 'lib/seo/json-ld';
import { siteUrl } from 'lib/site';

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: profile.name,
  url: siteUrl.href,
  author: buildPersonJsonLd(profile),
};

// Hero, Selected work, Agents, Experience, Contact
const RULER_SECTIONS = [0, 1, 2, 3, 4];
const MCP_URL = new URL('/api/mcp', siteUrl).href;
const caseStudies = getPublishedCaseStudies();
const TOOL_NAMES = getAgentTools({ profile, caseStudies }).map(({ name }) => name);

// Title and description come from the root layout's defaults (name, headline).
export default function HomePage(): JSX.Element {
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <ScrollRuler sections={RULER_SECTIONS}>
        <HeroSection
          name={profile.name}
          role={profile.role}
          since={profile.since}
          headline={profile.headline}
          headlineHighlight={profile.headlineHighlight}
          availability={profile.availability}
          cv={profile.cv}
          toolNames={TOOL_NAMES}
        />
        <ProofSection metrics={profile.metrics} />
        <SelectedWorkSection
          number={1}
          caseStudies={caseStudies}
        />
        <AgentsSection
          number={2}
          mcpUrl={MCP_URL}
        />
        <ExperienceSection
          number={3}
          experience={profile.experience}
          stack={profile.stack}
        />
        <ContactSection
          number={4}
          email={profile.email}
          contactNote={profile.contactNote}
          links={profile.links}
          calLink={profile.calLink}
        />
      </ScrollRuler>
    </>
  );
}
