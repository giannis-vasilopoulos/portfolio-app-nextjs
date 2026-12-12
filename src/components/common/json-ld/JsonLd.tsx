import type { JSX } from 'react';
import { serializeJsonLd } from 'lib/seo/json-ld';

interface JsonLdProps {
  readonly data: object;
}

export const JsonLd = ({ data }: JsonLdProps): JSX.Element => (
  <script type="application/ld+json">{serializeJsonLd(data)}</script>
);
