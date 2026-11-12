# GA4 connection - 12 November 2026

Public Measurement ID: `G-8CWK224C0H`. No secret or new environment variable is required.

## Required owner setting before deployment

In Google Analytics, open **Admin > Data streams > AB Collection** and turn **Enhanced measurement OFF** for this stream. The supplied screenshot showed it ON. The implementation explicitly sends public-page views; automatic history-based page views would otherwise duplicate these. Turning Enhanced Measurement off also prevents automatic form/search/outbound-link collection. This account setting was not changed or independently verified by this implementation.

Reference: [Google manual page-view instructions](https://developers.google.com/analytics/devguides/collection/ga4/views), including the separate warning about browser-history collection.

## Implemented scope

- Production builds on `abcollectionbyaadya.in` and `www.abcollectionbyaadya.in` only. Localhost and Vercel preview domains do not load the tag.
- Manual public storefront page views, including React route changes and back/forward navigation; repeated rendering does not create another page view.
- No account, authentication, admin, cart, wishlist, checkout or order pages. The tag is not loaded on an initial private deep link and collection is disabled while a private page is active.
- URLs omit query strings and fragments. Events use a fixed store title and empty referrer; no customer, order, search, form or payment data is passed by the application. Advertising signals/personalization are disabled.
- No purchase, revenue, conversion or refund instrumentation is added. No consent banner is implemented by this change; existing owner privacy/cookie disclosures and applicable consent requirements must be reviewed before enabling the tag.

## Checks and release verification

Run `node --import tsx --test scripts/analytics.test.ts`, `npm run lint` and `npm run build`. Tests use a stubbed browser and send no live events.

After the owner setting is applied and the approved code is deployed, open the public homepage in a browser without an analytics blocker, navigate to Shop and a product, and use **Reports > Realtime** to confirm receipt. Check browser network requests for the expected measurement ID and one `page_view` per public navigation. Verify private routes do not generate events. A local test or tag insertion is not proof of GA4 receipt; this still requires deployed verification and access to the Analytics reports. Do not share customer URLs or private screenshots during testing.

The earlier final handover PDFs and their integrity manifest remain historical and unchanged by this source update.
