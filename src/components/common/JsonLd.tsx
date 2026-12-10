import type { JSX } from 'react';
import { serializeJsonLd } from 'lib/seo/jsonLd';

interface JsonLdProps {
  readonly data: object;
}

export const JsonLd = ({ data }: JsonLdProps): JSX.Element => (
  <script type="application/ld+json">{serializeJsonLd(data)}</script>
);
