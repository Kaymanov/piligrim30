type AnalyticsCall = (...args: unknown[]) => void;
type YandexCall = AnalyticsCall & { a?: unknown[][]; l?: number };

declare global {
  interface Window {
    ym?: YandexCall;
    gtag?: AnalyticsCall;
    dataLayer?: unknown[][];
    piligrimAnalytics?: { yandex: string; google: string };
  }
}

export function analyticsIDs(settings: { yandex_metrika_id?: string; google_analytics_id?: string }) {
  return {
    yandex: /^[1-9][0-9]{0,19}$/.test(settings.yandex_metrika_id || '') ? settings.yandex_metrika_id! : '',
    google: /^G-[A-Z0-9]+$/.test(settings.google_analytics_id || '') ? settings.google_analytics_id! : '',
  };
}

export function trackLeadSubmitted(kind: 'contact' | 'callback' | 'quiz') {
  const config = window.piligrimAnalytics;
  if (!config) return;
  // A blocked/broken counter must never turn an accepted lead into a form error.
  try {
    if (config.yandex) window.ym?.(config.yandex, 'reachGoal', 'lead_submitted', { form_type: kind });
    if (config.google) window.gtag?.('event', 'generate_lead', { form_type: kind });
  } catch { /* Analytics is optional. No form values are passed to counters. */ }
}
