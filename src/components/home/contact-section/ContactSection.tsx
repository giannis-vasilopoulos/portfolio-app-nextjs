import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { CopyField } from 'components/common/copy-field/CopyField';
import { Section } from 'components/layout/section/Section';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'cn';

interface ContactSectionProps extends Readonly<
  Pick<Profile, 'email' | 'contactNote' | 'links' | 'calLink'>
> {
  readonly number: number;
}

const iconProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export const ContactSection = ({
  number,
  email,
  contactNote,
  links,
  calLink,
}: ContactSectionProps): JSX.Element => (
  <Section
    id="contact"
    number={number}
    title="Let’s build something precise."
    // Clears the sticky header and the § kicker when /#contact scrolls here.
    titleClassName="max-w-190 text-display-lg font-extrabold text-wrap scroll-mt-[calc(var(--header-height)+2.5rem)]"
    lede={contactNote}
    className="gap-6 border-t border-border py-12 md:py-24"
  >
    <div className="flex max-w-190 flex-col gap-6">
      {email && (
        <CopyField
          value={email}
          label="email address"
        />
      )}
      <div className="flex flex-wrap items-center gap-4 md:gap-5">
        {[
          { href: links.linkedin, label: 'LinkedIn' },
          { href: links.github, label: 'GitHub' },
        ].map(({ href, label }) => (
          <a
            key={label}
            href={href}
            className="inline-flex min-h-11 items-center gap-2 px-1 text-body-sm font-medium underline underline-offset-5"
          >
            {label}
            <svg {...iconProps}>
              <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
            </svg>
          </a>
        ))}
        {calLink && (
          <a
            href={calLink}
            // cn drops the base border-transparent, which the outline border would otherwise lose to.
            className={cn(buttonVariants({ variant: 'outline' }))}
          >
            Book a call
            <svg {...iconProps}>
              <rect
                x="4"
                y="5"
                width="16"
                height="15"
                rx="1"
              />
              <path d="M4 10h16M9 3v4M15 3v4" />
            </svg>
          </a>
        )}
      </div>
    </div>
  </Section>
);
