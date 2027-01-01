import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { BookCallLink } from 'components/common/book-call-link/BookCallLink';
import { CopyField } from 'components/common/copy-field/CopyField';
import { Icon } from 'components/common/icon/Icon';
import { Section } from 'components/layout/section/Section';

interface ContactSectionProps extends Readonly<
  Pick<Profile, 'email' | 'contactNote' | 'links' | 'calLink'>
> {
  readonly number: number;
}

export const ContactSection = ({
  number,
  email,
  contactNote,
  links: { linkedin, github },
  calLink,
}: ContactSectionProps): JSX.Element => (
  <Section
    id="contact"
    number={number}
    title="Let’s build something precise."
    // Clears the sticky header and the § kicker when /#contact scrolls here.
    titleClassName="max-w-190 text-display-lg text-wrap scroll-mt-[calc(var(--header-height)+2.5rem)]"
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
          { href: linkedin, label: 'LinkedIn' },
          { href: github, label: 'GitHub' },
        ].map(({ href, label }) => (
          <a
            key={label}
            href={href}
            className="inline-flex min-h-11 items-center gap-2 px-1 text-body-sm font-medium underline underline-offset-5"
          >
            {label}
            <Icon>
              <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
            </Icon>
          </a>
        ))}
        {calLink && <BookCallLink href={calLink} />}
      </div>
    </div>
  </Section>
);
