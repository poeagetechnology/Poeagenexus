// Google Analytics 4 loads only when an ID is configured and the visitor agrees.
const id = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
const KEY = 'nexus-analytics-consent';
export const analyticsConfigured = Boolean(id);
let started = false;

export function readConsent() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function saveConsent(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Storage is blocked: the choice applies to this page view only.
  }
  if (value === 'granted') startAnalytics();
}

export function startAnalytics() {
  if (!id || started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
  trackPage();
}

export const trackPage = () => started && window.gtag('event', 'page_view', { page_location: location.origin + location.pathname, page_title: document.title });
export const trackLead = (form) => started && window.gtag('event', 'generate_lead', { form_name: form });
