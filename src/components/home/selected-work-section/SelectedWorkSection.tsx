import type { JSX, ReactNode } from 'react';
import { Section } from 'components/layout/section/Section';
import { SiteArchitectureThumbnail } from 'components/signature/site-architecture-figure/SiteArchitectureThumbnail';
import type { ProjectCardStudy } from './project-card.types';
import { ProjectCard } from './ProjectCard';

interface SelectedWorkSectionProps {
  readonly number: number;
  readonly caseStudies: readonly ProjectCardStudy[];
}

const THUMBNAILS: Readonly<Record<string, ReactNode>> = {
  'agent-readable-portfolio': <SiteArchitectureThumbnail />,
};

export const SelectedWorkSection = ({
  number,
  caseStudies,
}: SelectedWorkSectionProps): JSX.Element | null => {
  if (caseStudies.length === 0) return null;

  return (
    <Section
      id="work"
      number={number}
      title="Selected work"
      className="pt-0 md:pt-0"
    >
      <div className="grid gap-6">
        {caseStudies.map((caseStudy) => (
          <ProjectCard
            key={caseStudy.slug}
            caseStudy={caseStudy}
            thumbnail={THUMBNAILS[caseStudy.slug]}
          />
        ))}
      </div>
    </Section>
  );
};
