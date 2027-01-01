import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { JSX, ReactNode } from 'react';
import { profile, type CaseStudy } from 'content-collections';
import { JsonLd } from 'components/common/json-ld/JsonLd';
import { SiteArchitectureFigure } from 'components/signature/site-architecture-figure/SiteArchitectureFigure';
import { CaseStudyBody } from 'components/work/case-study-body/CaseStudyBody';
import { CaseStudyHeader } from 'components/work/case-study-header/CaseStudyHeader';
import { HiringCta } from 'components/work/hiring-cta/HiringCta';
import { getCaseStudy, getPublishedCaseStudies } from 'lib/content/case-studies';
import { buildCaseStudyJsonLd } from 'lib/seo/json-ld';

interface CaseStudyPageProps {
  readonly params: Promise<Pick<CaseStudy, 'slug'>>;
}

const FIGURES: Readonly<Record<string, ReactNode>> = {
  'agent-readable-portfolio': <SiteArchitectureFigure />,
};

// Drafts and unknown slugs answer 404.
export const dynamicParams = false;

export const generateStaticParams = (): Pick<CaseStudy, 'slug'>[] =>
  getPublishedCaseStudies().map(({ slug }) => ({ slug }));

const loadCaseStudy = async (params: CaseStudyPageProps['params']): Promise<CaseStudy> => {
  const { slug } = await params;

  return getCaseStudy(slug) ?? notFound();
};

export const generateMetadata = async ({ params }: CaseStudyPageProps): Promise<Metadata> => {
  const { title, outcome } = await loadCaseStudy(params);

  return { title, description: outcome };
};

export default async function CaseStudyPage({ params }: CaseStudyPageProps): Promise<JSX.Element> {
  const caseStudy = await loadCaseStudy(params);

  return (
    <>
      <JsonLd data={buildCaseStudyJsonLd(caseStudy, profile)} />
      <article>
        <CaseStudyHeader
          caseStudy={caseStudy}
          figure={FIGURES[caseStudy.slug]}
        />
        <CaseStudyBody mdx={caseStudy.mdx} />
      </article>
      <HiringCta calLink={profile.calLink} />
    </>
  );
}
