// Set in Vercel Production only (ADR-0005), so dev and previews never load the SDK.
const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;

if (posthogKey) {
  // Dynamic import keeps posthog-js out of the pre-hydration bundle.
  void import('lib/init-posthog').then(({ initPosthog }) => initPosthog(posthogKey));
}
