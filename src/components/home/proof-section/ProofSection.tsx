import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { ProofStrip } from 'components/signature/proof-strip/ProofStrip';

type ProofSectionProps = Readonly<Pick<Profile, 'metrics'>>;

export const ProofSection = ({ metrics }: ProofSectionProps): JSX.Element | null => {
  if (!metrics?.length) return null;

  return (
    <section
      aria-label="Proof"
      className="px-5 pb-12 md:px-16 md:pb-24"
    >
      <ProofStrip metrics={metrics} />
    </section>
  );
};
