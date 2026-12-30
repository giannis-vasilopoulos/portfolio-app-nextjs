import { AnalyticsExtensions } from 'posthog-js/dist/extension-bundles';
import { posthog } from 'posthog-js/dist/module.slim';

export const initPosthog = (key: string): void => {
  posthog.init(key, {
    api_host: '/ingest',
    ui_host: 'https://eu.posthog.com',
    defaults: '2026-08-30',
    // Also needs "Cookieless tracking" on in the PostHog project, or events are dropped.
    cookieless_mode: 'always',
    person_profiles: 'never',
    capture_performance: { web_vitals: true },
    // The slim SDK sends only manual events: page changes, clicks and web vitals come from here.
    extensionClasses: AnalyticsExtensions,
  });
};
