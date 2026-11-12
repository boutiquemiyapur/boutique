// Public GA4 measurement ID, not a credential.
export const GA4_MEASUREMENT_ID = 'G-8CWK224C0H';
const SCRIPT_ID = 'ab-ga4-tag';
const PUBLIC_PATH = /^(?:\/(?:shop|about|contact|tailoring|shipping|returns|cancellation|privacy|terms|cookies|sale)?|\/(?:product|collections|sale)\/[A-Za-z0-9_%.-]+)\/?$/;

type AnalyticsWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean;
};

/** Manual page views require Enhanced Measurement OFF in this GA4 web stream.
 * No customer, order, search, form or payment data is accepted by this API.
 */
export function createPageAnalytics(browser: Window, doc: Document, production: boolean) {
  const win = browser as AnalyticsWindow;
  const enabled = production && browser.location.protocol === 'https:' &&
    ['abcollectionbyaadya.in', 'www.abcollectionbyaadya.in'].includes(browser.location.hostname);
  let initialized = false;
  let previousPath: string | null = null;

  return (path: string | null) => {
    if (!enabled) return;
    // Match rendered metadata to the actual route: initial home state must not
    // record a false home visit during deep-link hydration on private pages.
    const cleanPath = path?.split(/[?#]/, 1)[0];
    const eligible = cleanPath && PUBLIC_PATH.test(cleanPath) &&
      browser.location.pathname.replace(/\/$/, '') === cleanPath.replace(/\/$/, '');
    win[`ga-disable-${GA4_MEASUREMENT_ID}`] = !eligible;
    if (!eligible) { previousPath = null; return; }
    const location = `${browser.location.origin}${cleanPath}`;
    if (previousPath === cleanPath) return;
    win.dataLayer ??= [];
    win.gtag ??= function () { win.dataLayer!.push(arguments); };
    // Override defaults before loading the tag: never forward full URLs,
    // queries, fragments, external referrer paths or dynamic private titles.
    win.gtag('set', { page_location: location, page_referrer: '', page_title: 'AB Collection by Aadya' });
    if (!initialized) {
      win.gtag('js', new Date());
      win.gtag('config', GA4_MEASUREMENT_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      if (!doc.getElementById(SCRIPT_ID)) {
        const script = doc.createElement('script');
        script.id = SCRIPT_ID;
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
        doc.head.appendChild(script);
      }
      initialized = true;
    }
    win.gtag('event', 'page_view', {
      send_to: GA4_MEASUREMENT_ID,
      page_location: location,
      page_title: 'AB Collection by Aadya',
      page_referrer: '',
    });
    previousPath = cleanPath;
  };
}
