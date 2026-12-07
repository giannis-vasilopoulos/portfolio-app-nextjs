// Set in Vercel Production only (ADR-0005), so dev and previews never load the SDK.
const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;

if (posthogKey) {
  // Dynamic import keeps posthog-js out of the pre-hydration bundle.
  void import('posthog-js').then(({ default: posthog }) =>
    posthog.init(posthogKey, {
      api_host: '/ingest',
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      // Also needs "Cookieless tracking" on in the PostHog project, or events are dropped.
      cookieless_mode: 'always',
      person_profiles: 'never',
      capture_performance: { web_vitals: true },
    }),
  );
}
