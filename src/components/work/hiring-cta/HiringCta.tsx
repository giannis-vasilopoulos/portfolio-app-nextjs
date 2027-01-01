import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { BookCallLink } from 'components/common/book-call-link/BookCallLink';
import { CvMenu } from 'components/common/cv-menu/CvMenu';
import { Icon } from 'components/common/icon/Icon';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'lib/cn';

type HiringCtaProps = Readonly<Pick<Profile, 'calLink'>>;

const TITLE_ID = 'hiring';
const ctaClasses = 'max-md:justify-between';

export const HiringCta = ({ calLink }: HiringCtaProps): JSX.Element => (
  <section
    aria-labelledby={TITLE_ID}
    className="px-5 pb-12 md:px-16 md:pb-20"
  >
    <div className="flex flex-col gap-4 border-[1.5px] border-title-block-border bg-title-block-bg p-5 md:p-6 lg:flex-row lg:items-center lg:justify-between">
      <h2
        id={TITLE_ID}
        className="font-display text-heading-lg text-balance"
      >
        Hiring for this kind of work?
      </h2>
      <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
        <SiteLink
          href="/#contact"
          className={cn(buttonVariants(), ctaClasses)}
        >
          Get in touch
          <Icon>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </Icon>
        </SiteLink>
        {calLink && (
          <BookCallLink
            href={calLink}
            className={ctaClasses}
          />
        )}
        <CvMenu className={ctaClasses} />
      </div>
    </div>
  </section>
);
