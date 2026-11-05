# AB Collection by Aadya — Phase 2 Source-of-Truth Documentation Audit

**Status:** Read-only audit. No application code, existing Markdown, Production data, Git commits, deployments, or LIVE payment/refund operations were changed.

**Inspection date:** 2026-11-03 (local checkout)

**Scope:** Local Git working copy at `C:\Users\pavan\Downloads\ab-collection`. Production consoles, live orders, webhook delivery, cron history, IAM, and billed accounts were **not** re-queried in this session.

---

## 1. Baseline and repository status

### 1.1 Git identity

| Item | Verified value |
| --- | --- |
| Branch | `main` |
| HEAD commit | `7a8109d87088707539eb3c2ba3bff48bfbe985b9` |
| Subject | `UI category fix in HOME Page` |
| Author / committer | `chintapallipavankumar2004` |
| Commit time | 2026-10-29 11:45:25 +0530 |
| Remote | `origin` → `https://github.com/boutiquemiyapur/boutique.git` |
| Tracking | `main...origin/main` with **no ahead/behind** against the locally stored `origin/main` tip (same SHA) |
| Working tree | `git status --porcelain` empty (tracked files match HEAD) |

This session did **not** run `git fetch`. Parity with GitHub is therefore **verified against the local remote-tracking ref only**, not against a freshly fetched GitHub tip.

### 1.2 Does this checkout contain the latest completed features?

**Relative to this repository’s commit history: yes.** HEAD is the newest local commit. Recent history (newest first) includes homepage category UI, shared homepage banner, sale campaigns, product discount, EMI/Razorpay checkout config, gallery, refund management, cancellation/refund, cart/wishlist stabilization, and earlier payment work.

**Relative to Production: unverified.** Deployed Vercel commit, injected environment, Firestore rules on the live project, Razorpay Dashboard, and cron-job.org state were not inspected here. Historical reports (especially `CLOUDINARY_SETUP.md` and `PAYMENT_SECURITY_AUDIT.md`) cite **older** Production deployments (for example Cloudinary signer inspection on commit `2fed545`). Treat Production as a separate system until an owner confirms the live Git SHA.

### 1.3 Local vs Production distinction

| Layer | This checkout (verified in source) | Production (this session) |
| --- | --- | --- |
| Application source | SHA `7a8109d` | Unverified |
| Firestore rules file | `firestore.rules` in repo | Deployed rules not compared |
| Vercel env / `VERCEL_ENV` | Names listed in `.env.example` and `PAYMENT_ENVIRONMENTS.md` | Presence/values not re-read |
| Razorpay LIVE vs test | Code selects LIVE only when `VERCEL_ENV=production` **and** `PAYMENTS_LIVE_ENABLED=true` | Not verified |
| Refund execution | `LIVE_REFUND_EXECUTION_ENABLED = true` in source **plus** persisted admin `refundSettings` | Whether Production is running this SHA and whether admin toggle is ON is unverified |
| Domain | SEO/brand origin intended as `https://abcollectionbyaadya.in` (from `src/config/seo.ts` / brand config) | DNS/hosting mapping unverified here |

### 1.4 Repository structure (top level, application-relevant)

```text
api/                 Vercel serverless entrypoints (Hobby cap: 12 files)
server/              Shared trusted payment, order, inventory, sales logic
src/                 React 19 SPA (Vite)
scripts/             Node test suites, admin-claim tool, build budget check
public/              Static assets including robots.txt
docs/documentation-planning/  This audit only (new)
*.md                 Existing feature/audit reports at repo root (not updated)
firestore.rules, firestore.indexes.json, storage.rules, firebase.json
vercel.json, vite.config.ts, package.json, .env.example
```

Ignored / local-only (do not document as source of truth): `node_modules/`, `dist/`, `.vercel/`, `.env.local`, emulator logs. **Do not commit or quote `.env.local`.**

### 1.5 Dependency versions (from `package.json`)

| Package | Declared version |
| --- | --- |
| react / react-dom | ^19.0.1 |
| typescript | ~5.8.2 |
| vite | ^6.2.3 |
| tailwindcss / @tailwindcss/vite | ^4.1.14 |
| firebase | ^12.18.0 |
| firebase-admin | ^14.3.0 |
| lucide-react | ^0.546.0 |
| motion | ^12.23.24 |
| express | ^4.21.2 (present; storefront is Vite SPA, not an Express app) |
| @google/genai | ^2.4.0 (dependency present; storefront commerce path does not use it as a checkout backend) |
| canvas-confetti | ^1.9.4 |

Package name remains `react-example`. README is a single line: `# boutique`.

Node requirement implied by Firebase Admin 14: **Node 22+**.

### 1.6 Validation commands present in `package.json`

`lint` → `tsc --noEmit`. `build` → Hobby function-budget check then `vite build`. Feature test scripts exist for payments, refunds, campaigns, shopping UX, webhooks, etc. Several suites exist on disk **without** a dedicated npm script (see §2.16).

---

## 2. Complete feature inventory (source-backed)

Evidence is **local source**. “Implemented” means code exists on HEAD. It does **not** mean Production is running it.

### 2.1 Frontend architecture and routing

| Topic | Evidence |
| --- | --- |
| SPA shell | `src/main.tsx`, `src/App.tsx` |
| Global state | `src/context/StoreContext.tsx` |
| Custom History API router (no React Router) | `pathForView` / `navigateFromUrl` in `src/context/StoreContext.tsx`; `popstate` in `src/App.tsx` |
| Vercel SPA fallback | `vercel.json` rewrite `/(.*)` → `/index.html` (after sitemap and campaign admin rewrite) |
| View union | `src/types/index.ts` (`AppView`) |
| Theme tokens | `src/index.css` (`@theme` navy/ivory/gold) |
| Brand lockup | `src/config/brand.tsx` |
| SEO | `src/components/common/SeoManager.tsx`, `src/config/seo.ts`, `api/sitemap.ts`, `public/robots.txt` |

**Customer routes (code):** `/`, `/shop`, `/collections/{slug}`, `/product/{id}`, `/sale`, `/sale/{slug}`, `/cart`, `/wishlist`, `/checkout`, `/order-confirmation/{id}`, `/orders/{id}`, `/account`, `/about`, `/contact`, `/tailoring`, `/login`, `/register`, `/forgot-password`, `/admin`, policy paths `/shipping` `/returns` `/cancellation` `/privacy` `/terms` `/cookies`, `/404`.

### 2.2 Customer-facing features

| Feature | Primary files |
| --- | --- |
| Home (hero, collections, featured) | `src/components/home/StorefrontHomePage.tsx`, `HeroBanner.tsx`, `ShopByCollection.tsx`, `FeaturedGrid.tsx`, `src/utils/homeCollections.ts` |
| Shop / filters / sort | `src/components/shop/ProductListingPage.tsx` |
| Product detail, gallery, reviews | `src/components/product/ProductDetailPage.tsx`, `src/components/common/ProductCard.tsx`, `ProductImage.tsx` |
| Quick view / size guide | `QuickViewModal.tsx`, `SizeGuideModal.tsx` |
| Cart page + drawer | `src/components/cart/CartPage.tsx`, `CartDrawer.tsx` |
| Wishlist page + drawer | `src/components/common/WishlistPage.tsx`, `WishlistDrawer.tsx` |
| Auth | `src/components/auth/AuthPage.tsx`, `src/firebase/auth.ts` |
| Account | `src/components/account/CustomerAccountPage.tsx` |
| Checkout (Razorpay Standard Checkout) | `src/components/checkout/CheckoutPage.tsx`, `PaymentRecovery.tsx`, `src/services/paymentClient.ts` |
| Order confirmation / tracking | `OrderConfirmationPage.tsx`, `OrderTrackingPage.tsx` |
| Sale campaign storefront | `src/components/sales/SaleCampaignPage.tsx`, `SaleOfferBadge.tsx`, `src/hooks/useCampaignCatalog.ts`, `src/services/saleCampaignClient.ts` |
| About / contact / tailoring / policies | `AboutArtisansPage.tsx`, `ContactConciergePage.tsx`, `TailoringGuidePage.tsx`, `StaticPage.tsx` |
| WhatsApp | `src/utils/whatsapp.ts`, `FloatingWhatsAppButton.tsx` |
| Coupons (browser apply; server re-prices at checkout) | `StoreContext.tsx`, `server/payments/checkout.ts` |
| Product pricing / discounts | `src/utils/productPricing.ts`, `src/utils/checkoutTotals.ts` |

Cart and wishlist require authenticated Firebase UID; private documents live under `carts/{uid}` and `wishlists/{uid}` (`src/services/commerceRepository.ts`, `firestore.rules`).

### 2.3 Admin panel features

Shell: `src/components/admin/AdminPortalPage.tsx` (tabs). Access: Firebase ID token claim `admin === true` (`src/firebase/auth.ts`, `ProtectedAdmin` in `src/App.tsx`). Firestore `users/{uid}.role` is **not** the admin gate (`ADMIN_ACCESS.md` matches `firestore.rules`).

| Tab | Evidence |
| --- | --- |
| Dashboard | `AdminPortalPage.tsx` metrics; payment grouping via `src/utils/paymentState.ts` |
| Products / archive | `AdminPortalPage.tsx`, `src/services/cmsRepository.ts` |
| Categories | category manager in admin portal; `src/utils/categoryData.ts` |
| Orders / fulfilment | `src/components/admin/AdminOrders.tsx`; fulfilment API `api/orders/fulfil.ts` |
| Customers | admin portal customer list; `customers/{id}` rules |
| Inventory | inventory manager; `src/utils/inventoryData.ts`; `server/orders/inventory.ts` |
| Marketing / sale campaigns | campaign manager; `server/sales/adminHandler.ts`, `api/sales.ts` rewrite |
| Banners | CMS banners + `MediaUploader.tsx` |
| Website content / contact / about | CMS editors in admin portal |
| Enquiries | `CustomerEnquiriesPanel.tsx`, `contactMessageRepository.ts` |
| Settings (checkout charges, low stock) | admin settings editor + `cmsRepository` |
| Payment & refund settings | `AdminRefundSettings.tsx`, `api/admin/refund-settings.ts` |
| Refund confirmation | `RefundConfirmationDialog.tsx`, `AdminRefundActions.tsx`, `refundManagementClient.ts` |
| Cancellation review | `AdminCancellationPanel.tsx`, `cancellationClient.ts` |
| Media upload | `MediaUploader.tsx`, `src/services/mediaUploadService.ts`, `api/cloudinary/sign.ts` |
| Grant/revoke admin claim (CLI, not in UI) | `scripts/set-admin-claim.mjs` |

### 2.4 Firebase Authentication and authorization

| Topic | Evidence |
| --- | --- |
| Client SDK | `src/firebase/config.ts` |
| Email/password, persistence, reset | `src/firebase/auth.ts` |
| Admin claim from **fresh** ID token | `sessionFromFreshToken` in `src/firebase/auth.ts` |
| Server token verify + admin | `server/payments/http.ts` (`authenticate`) |
| Build-time Firebase isolation | `vite.config.ts` + `validateBuildEnvironment` in `server/payments/environment.ts` |
| Anonymous auth flag | `VITE_FIREBASE_ENABLE_ANONYMOUS_AUTH` (default example `false`) |

Documented Firebase project id `boutique-79308` appears in `ADMIN_ACCESS.md` and `FIRESTORE_MIGRATION.md`. Whether Production pins still equal that project is **owner-confirmed only**.

### 2.5 Firestore collections, rules, indexes

**Rules:** `firestore.rules` (deployed separately via Firebase CLI; `firebase.json` **does** exist — contrary to `TECHNICAL_OVERVIEW.md`).

**Indexes file:** `firestore.indexes.json` — `"indexes": []` plus a collection-group field override on `orders.data.id`.

| Collection / path | Purpose (from rules + server code) | Client write |
| --- | --- | --- |
| `products/{id}` | Catalog | Admin only |
| `productSkus/{skuKey}` | SKU uniqueness | Admin only |
| `categories/{id}` | Category metadata | Admin only |
| `coupons/{id}` | Promo codes (public read) | Admin only |
| `settings/{id}` | Public settings (charges, thresholds) | Admin only |
| `banners`, `siteContent`, `about`, `contact` | CMS | Admin only |
| `contactMessages/{id}` | Enquiries | Validated public create |
| `customers/{id}` | Admin customer records | Admin only |
| `users/{uid}` | Profile | Owner constrained |
| `users/{uid}/orders/{id}` | Legacy orders | **No client writes** |
| `orders/{id}` | Canonical orders | **No client create/update/delete** |
| `carts/{uid}`, `wishlists/{uid}` | Private shopping bags | Owner |
| `reviews/{id}` | Reviews | Signed-in create |
| `saleCampaigns/{id}` (+ `products` sub) | Campaigns | **No client writes** |
| `saleCampaignSlugs`, `saleProductAssignments`, `saleCampaignControl` | Campaign integrity | Server only |
| `checkoutRequests`, `paymentAttempts`, `paymentEvents` | Payment ops | Server only |
| `inventoryReservations`, `inventoryMovements` | Stock reservation ledger | Server only |
| `cancellationAudits`, `paymentRateLimits` | Audits / rate limits | Server only |
| `refundSettings`, `refundReviews` | Refund gates / confirmation | Server only |

**Index risk:** `api/payments/reconcile.ts` queries `paymentAttempts` with `where('nextCheckAt','<=',…)` **and** `orderBy('nextCheckAt')`. A composite index is **not** declared in `firestore.indexes.json`. Whether Production already has a console-created index is **unverified**.

### 2.6 Backend API endpoints

Vercel Hobby: `scripts/check-vercel-function-budget.mjs` enforces **≤12** files under `api/`. Current count is **12**.

| Endpoint | File | Auth | Role |
| --- | --- | --- | --- |
| `POST /api/payments/create-order` | `api/payments/create-order.ts` | Bearer ID token | Create Razorpay-backed checkout + reservation |
| `POST /api/payments/verify` | `api/payments/verify.ts` | Bearer | Signature verify |
| `POST /api/payments/status` | `api/payments/status.ts` | Bearer | Poll/reconcile customer attempt |
| `POST /api/payments/webhook` | `api/payments/webhook.ts` | `x-razorpay-signature` + raw body | Provider events (`bodyParser: false`) |
| `GET /api/payments/reconcile` | `api/payments/reconcile.ts` | `Authorization: Bearer CRON_SECRET` | Batch recovery (max 5); **does not initiate refunds** |
| `POST /api/orders/create` | `api/orders/create.ts` | n/a | **410 COD_DISABLED** |
| `POST /api/orders/fulfil` | `api/orders/fulfil.ts` | Admin token | Fulfilment status |
| `POST /api/orders/cancellation` | `api/orders/cancellation.ts` | Customer (request) or admin | Cancel quote/approve/refund review/execute |
| `POST /api/admin/refund-settings` | `api/admin/refund-settings.ts` | Admin | Refund enablement toggle |
| `GET/POST /api/sales` | `api/sales.ts` | Public GET/POST prices; admin via rewrite | Campaigns |
| `POST /api/admin/sale-campaigns` | rewrite → `api/sales.ts` | Admin | Campaign admin |
| `POST /api/cloudinary/sign` | `api/cloudinary/sign.ts` | Admin token | Signed upload |
| `GET /sitemap.xml` | rewrite → `api/sitemap.ts` | Public | Sitemap |

Shared server modules: `server/payments/*`, `server/orders/*`, `server/sales/*`.

### 2.7 Razorpay checkout, webhook, reconciliation, refunds

| Workflow | Evidence |
| --- | --- |
| Mode live vs test | `paymentMode()` — production → live keys `rzp_live_`; else `rzp_test_` (`server/payments/environment.ts`) |
| Provider HTTP | `server/payments/provider.ts` (`checkout_config_id: 'config_TnT66HkFpG4oK4'`) |
| Trusted pricing + 15-minute reservation | `server/payments/checkout.ts`, `server/payments/service.ts`, `server/orders/inventory.ts` |
| Checkout.js | `src/services/paymentClient.ts` |
| Webhook HMAC | `api/payments/webhook.ts`, `validSignature` in provider |
| Reconcile + refund **observation** | `api/payments/reconcile.ts` → `PaymentService.reconcile` + `CancellationService.recoverRefund(..., false)` |
| Customer cancel request | `cancellationClient.ts` action `request` |
| Admin approve/reject/quote | `api/orders/cancellation.ts` |
| Dual refund gates | `LIVE_REFUND_EXECUTION_ENABLED` **and** `RefundSettingsService` (`server/orders/refundPolicy.ts`, `refundSettings.ts`) |
| Historical COD | Readable; fulfilment copy path in `server/orders/fulfil.ts`; `historicalCod()` in `src/utils/paymentState.ts` |
| New COD | Disabled (`api/orders/create.ts` 410) |

**EMI:** Display config ID is hardcoded in provider (see `GALLERY_EMI_FIX.md`). Account-level EMI disablement is **Dashboard/support**, not proven by this repo.

### 2.8 Cloudinary

Signed browser upload: `mediaUploadService.ts` → `/api/cloudinary/sign` → Cloudinary `image/upload`. Folders: `products`, `banners`, `about`. Firebase Storage rules exist (`storage.rules`) for a parallel path; **new admin uploads documented as Cloudinary**. Historical Firebase Storage URLs may still render.

### 2.9 Inventory and order lifecycle

| Topic | Evidence |
| --- | --- |
| Variant vs shared stock | `src/utils/inventoryData.ts`, checkout validation |
| Reserve / consume / release | `server/orders/inventory.ts`, `inventoryReservations`, `inventoryMovements` |
| Order statuses | `src/types/index.ts` `OrderStatus`; fulfil allow-list in `api/orders/fulfil.ts` |
| Payment states | `PaymentState` in `src/types/index.ts` |
| Cart cleanup on capture | `server/payments/cartCleanup.ts` used by `PaymentService` (proposal doc is stale) |

### 2.10 Coupons, discounts, campaigns

| Topic | Evidence |
| --- | --- |
| Coupons | Firestore `coupons`, admin CRUD, server re-validation at checkout |
| Product-level discount | `src/utils/productPricing.ts`, `PRODUCT_DISCOUNT_IMPLEMENTATION.md` |
| Sale campaigns | `server/sales/campaigns.ts`, `SALE_CAMPAIGNS_IMPLEMENTATION.md` |
| Checkout charges | CMS settings; `src/utils/checkoutTotals.ts` |

### 2.11 Environment variables (names only)

From `.env.example` and `server/payments/environment.ts` (never log values):

**Browser (`VITE_`):** `VITE_FIREBASE_ENABLED`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_ENABLE_ANONYMOUS_AUTH`. Generated: `VITE_FIREBASE_ENV_VALIDATED` (must not be set manually).

**Server / Vercel:** `FIREBASE_PRODUCTION_PROJECT_ID`, `FIREBASE_PRODUCTION_WEB_API_KEY`, optional `FIREBASE_TEST_PROJECT_ID`, `FIREBASE_TEST_WEB_API_KEY`, `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `PAYMENTS_LIVE_ENABLED`, `CRON_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NODE_OPTIONS`.

**Platform-supplied:** `VERCEL`, `VERCEL_ENV`. Emulator hosts must be **absent** on server APIs.

### 2.12 Vercel configuration and deployment

- `vercel.json`: noindex headers for private routes; `/api/admin/sale-campaigns` rewrite; `/sitemap.xml`; SPA catch-all.
- **No `crons` key.** Reconciliation is designed for an **external** minute scheduler (`PAYMENT_ENVIRONMENTS.md`, `PAYMENT_SECURITY_AUDIT.md`).
- Hobby **12-function** budget is a hard build gate.
- Vite does not run `/api` locally; serverless testing needs Vercel-compatible runtime or emulator suites.

### 2.13 Error handling and security controls

| Control | Evidence |
| --- | --- |
| Fail-closed payment env | `validatePaymentEnvironment` |
| Rate limits | `paymentRateLimits` via `server/payments/http.ts` |
| Timing-safe cron compare | `api/payments/reconcile.ts` |
| Webhook raw body | `api/payments/webhook.ts` |
| Client cannot write orders/payments | `firestore.rules` |
| Admin claim not from Firestore role | `firestore.rules` `isAdmin()` |
| Allowlisted error messages to UI | `paymentClient.ts` `messages` map |
| Robots noindex private paths | `vercel.json` |

### 2.14 Automated tests

On disk under `scripts/` (non-exhaustive mapping):

| Suite | Files | npm script |
| --- | --- | --- |
| Payments foundation / env | `payment-foundation.test.ts`, `payment-environment.test.ts` | `test:payments` |
| Payment client / presentation | `payment-client.test.mjs`, `payment-presentation.test.mjs` | `test:payment-client` |
| Payment emulator | `payment-emulator.test.ts`, `payment-emulator-runner.mjs`, `firebase.payments.test.json` | `test:payment-emulator` |
| Webhook | `payment-webhook.test.mjs` | `test:payment-webhook` |
| Security audit regressions | `payment-security-audit.test.ts` | `test:payment-security` |
| Refunds | `refund-management*.ts/mjs`, `manual-refund-provider.test.mjs` | `test:refund-management` |
| Cancellation | `cart-cancellation-refund.test.ts`, `cancellation-api.test.mjs` | `test:cancellation-refunds` |
| Campaigns | `sale-campaigns*.ts/mjs` | `test:sale-campaigns` (+ browser) |
| Pricing | `product-pricing.test.ts` | `test:product-pricing` |
| Shopping UX | `shopping-ux.test.mjs` | `test:shopping-ux` |
| Home collections | `home-collections.test.ts` | `test:home-collections` |
| Cloudinary signer | `cloudinary-sign.test.ts` | **no npm script** (documented as raw node command) |
| Catalog / order doubles | `admin-driven-catalog.test.mjs`, `order-transaction.test.mjs` | **no npm script** |
| Inventory | `inventory-management.test.mjs` | **no npm script** |
| Gallery | `product-gallery.test.mjs` | **no npm script** |
| Rules emulator | `payment-rules.test.mjs` | **no npm script** |
| Extra emulators | `*-emulator.test.ts`, `shopping-emulator.test.mjs` | mixed / none |

ESLint is **not** configured. `lint` is TypeScript only.

---

## 3. Proposed documentation table of contents

Four deliverables. Screenshot call-outs are **placeholders for Phase 3/4**, not captured in this audit.

### Deliverable A — Technical Architecture & API Reference

1. Purpose, audience, and Production vs source disclaimer  
2. System context diagram (SPA, Vercel functions, Firebase, Cloudinary, Razorpay, cron-job.org)  
3. Repository map and runtime topology  
4. Custom routing and SEO  
5. Domain model (`src/types/index.ts`)  
6. Firestore data model, rules, indexes, security invariants  
7. Authentication, sessions, admin claims  
8. Storefront data flow (`StoreContext` + repositories)  
9. Trusted checkout and inventory state machine (diagram)  
10. Razorpay integration (create, Checkout.js, verify, webhook events, reconcile)  
11. Cancellation and refund state machine (diagram) including dual gates  
12. HTTP API reference (every `/api/*` method, auth, error codes)  
13. Sale campaigns and pricing APIs  
14. Cloudinary signed upload contract  
15. Environment variable catalog (names, scopes, fail-closed rules)  
16. Vercel Hobby constraints and rewrites  
17. Test matrix and what they do **not** prove  
18. Known historical COD compatibility  

**Diagrams:** C4-style context; sequence (checkout); inventory reserve/consume/release; refund dual-gate; webhook vs cron vs client poll.

**Screenshots:** none required in A except optional annotated sequence from a **test** checkout (never LIVE secrets).

### Deliverable B — Developer Setup & Maintenance Guide

1. Prerequisites (Node 22+, npm, Firebase CLI optional)  
2. Clone, install, `.env.example` → `.env.local` (no Production secrets in Preview)  
3. Local Vite (`npm run dev`) vs API testing (Vercel CLI / emulators)  
4. Firebase emulator payment suite  
5. Granting admin claims (`npm run admin:grant`)  
6. Lint, build, per-feature tests  
7. Adding a public route (router + SEO + sitemap + vercel headers)  
8. Adding an API file (Hobby 12-function cap; prefer consolidating)  
9. Changing Firestore schema (rules + indexes + server validation together)  
10. Deploy checklist (Vercel Production vs Preview isolation)  
11. Incident runbooks: payment 503, webhook signature, reconcile 401, Cloudinary 503 `ERR_REQUIRE_ESM`  
12. What never to do (VITE_ secrets, client order writes, live key on Preview)

**Screenshots:** local `.env.example` filled with **dummy** names; Firebase emulator running; Vercel env UI with values masked.

### Deliverable C — Admin User Guide

1. How admin access works (claim, not Firestore role)  
2. Sign-in / token refresh  
3. Dashboard metrics meaning  
4. Products, SKUs, categories, inventory  
5. Banners (1920×800 / 1080×1350) and Cloudinary upload  
6. Content, About, Contact, enquiries  
7. Checkout charges and low-stock threshold  
8. Sale campaigns (publish windows, slugs)  
9. Orders: payment groups, historical COD, fulfilment, tracking  
10. Customer cancellation requests  
11. Payment & Refund Settings (OFF vs ON, confirmation dialog)  
12. What admin **cannot** do from the browser (financial collections)  
13. Mobile admin navigation  

**Screenshots:** each admin tab on desktop + mobile; refund confirmation dialog; order filters including Historical COD.

### Deliverable D — Service Access & Ownership Handover Checklist

1. Named owners and backup owners  
2. GitHub org/repo access  
3. Vercel project `boutique` / Production domain  
4. Firebase Production project + Auth authorized domains  
5. Razorpay LIVE merchant, webhook URL, saved checkout config  
6. Cloudinary cloud  
7. GoDaddy/DNS (if used)  
8. cron-job.org job (URL, cadence, **token rotation status**)  
9. Billing and renewals calendar  
10. Backup/export of Firestore  
11. Secret inventory (locations only, not values)  
12. Recovery: lost admin, lost Vercel, Razorpay dispute  
13. Sign-off page  

**Screenshots:** access lists with emails visible, secrets **fully redacted**.

---

## 4. Source-to-section evidence matrix

| Proposed chapter (Deliverable A unless noted) | Source files | Key modules/functions | Tests | Missing / verify |
| --- | --- | --- | --- | --- |
| Routing | `src/App.tsx`, `src/context/StoreContext.tsx`, `vercel.json` | `pathForView`, `navigateFromUrl` | none dedicated | Confirm Production rewrite order |
| Domain model | `src/types/index.ts` | `Order`, `PaymentState`, `AppView` | type-checked via `lint` | — |
| Firestore | `firestore.rules`, `firestore.indexes.json`, `src/services/commerceRepository.ts`, `cmsRepository.ts` | `isAdmin()`, `owns()` | `scripts/payment-rules.test.mjs` (emulator) | Deployed rules SHA; composite index for `paymentAttempts` |
| Auth | `src/firebase/auth.ts`, `config.ts`, `scripts/set-admin-claim.mjs` | `startAuthSession`, `sessionFromFreshToken` | — | Authorized domains in Console |
| Checkout | `paymentClient.ts`, `CheckoutPage.tsx`, `server/payments/service.ts`, `checkout.ts` | `PaymentService.create`, `openPayment` | `test:payments`, `test:payment-client`, emulator | LIVE INR 1 only with owner approval |
| Webhook | `api/payments/webhook.ts`, `provider.ts` | `validSignature`, event observe | `test:payment-webhook` | Dashboard subscriptions vs code list |
| Reconcile | `api/payments/reconcile.ts` | Bearer compare, limit 5 | refund-management API tests | cron-job.org + index |
| Refunds | `refundPolicy.ts`, `cancellation.ts`, `refundSettings.ts`, `api/orders/cancellation.ts` | `LIVE_REFUND_EXECUTION_ENABLED`, `prepareRefundReview` | `test:refund-management`, `test:cancellation-refunds` | Production toggle; whether HEAD is deployed |
| Inventory | `server/orders/inventory.ts` | reserve/consume/release | cart-cancellation + payment emulator | TTL policy (docs say never TTL-release reservations) |
| Fulfilment | `api/orders/fulfil.ts`, `server/orders/fulfil.ts` | `fulfilOrder` | order-transaction tests | COD migration copies only in admin transaction |
| Campaigns | `api/sales.ts`, `server/sales/*` | `activeCampaigns`, `adminHandler` | `test:sale-campaigns` | — |
| Cloudinary | `api/cloudinary/sign.ts`, `mediaUploadService.ts` | sign + XHR upload | `cloudinary-sign.test.ts` | `NODE_OPTIONS` on **current** Production deployment |
| SEO | `seo.ts`, `SeoManager.tsx`, `api/sitemap.ts` | `metadataForView` | — | Crawler JS execution |
| Env isolation | `server/payments/environment.ts`, `vite.config.ts` | `validateClientFirebase` | `payment-environment.test.ts` | Preview currently blocked without Test Firebase |
| Admin UI (C) | `AdminPortalPage.tsx` + admin components | tabs list | refund UI tests | Screenshot pack |
| Handover (D) | cannot be fully sourced | — | — | Owner questionnaire §6 |

---

## 5. Outdated documentation findings

Classification applies to **important operational statements**, not every sentence.

| Document | Finding | Class |
| --- | --- | --- |
| `README.md` | Only `# boutique`; no setup | **Outdated** / insufficient |
| `TECHNICAL_OVERVIEW.md` | States checkout `PaymentMethod = 'cod'`; “no live Razorpay”; “online payments not implemented” | **Incorrect** vs HEAD |
| `TECHNICAL_OVERVIEW.md` | Claims project has no `firebase.json` | **Incorrect** (`firebase.json` present) |
| `TECHNICAL_OVERVIEW.md` | Incomplete APIs (omits payments, cancellation, sales, refund-settings, fulfil) | **Outdated** |
| `TECHNICAL_OVERVIEW.md` | Admin nav omits campaigns and refund settings | **Outdated** |
| `TECHNICAL_OVERVIEW.md` | Env list omits Razorpay, pins, `CRON_SECRET`, isolation vars | **Outdated** |
| `TECHNICAL_OVERVIEW.md` | “Constrained customer cancel” on canonical orders | **Outdated** — rules now `allow update: if false` on `/orders/{id}` |
| `FIRESTORE_MIGRATION.md` | Bundled catalog fallback; guest localStorage cart copy; “build Cloud Function before real orders” | **Outdated / incorrect** vs current catalog/payment architecture |
| `ADMIN_DRIVEN_CATALOG_REPORT.md` | Instructs completing a test **COD** order | **Outdated** |
| `PAYMENT_IMPLEMENTATION.md` | Accurate as a 2026-10-05 implementation log; “not production-certified”; historical staging §§ still mixed with current policy pointer | **Current and verified** as history; **do not** treat as live runbook without `PAYMENT_ENVIRONMENTS.md` |
| `PAYMENT_ENVIRONMENTS.md` | Matches current env validation design | **Current and verified** as intended policy; Production compliance **unverified** this session |
| `PAYMENT_CART_CLEANUP_PROPOSAL.md` | Status DEFERRED; says cleanup not implemented | **Outdated** — `server/payments/cartCleanup.ts` is used by `PaymentService` |
| `ORDER_CANCELLATION_REFUND_IMPLEMENTATION.md` | Says leave `LIVE_REFUND_EXECUTION_ENABLED=false` | **Outdated** vs `refundPolicy.ts` (`true` on HEAD) |
| `ADMIN_REFUND_MANAGEMENT_IMPLEMENTATION.md` | Local gate prepared true; not deployed | **Current as a work log**; Production activation **unverified** |
| `PAYMENT_SECURITY_AUDIT.md` | Mix of later sections: cron token **compromised** (E1), gate false in some sections and true in others | **Requires owner confirmation** + treat E1 as **open until rotation evidenced**; internal contradictions |
| `PAYMENT_SECURITY_AUDIT.md` | “Deployed refundPolicy false” vs current source `true` | **Outdated** relative to HEAD |
| `CLOUDINARY_SETUP.md` | Runtime `NODE_OPTIONS` diagnosis; Production SHA `2fed545` | **Partially current** (code still needs Node require-ESM); deployment SHA **outdated** |
| `GALLERY_EMI_FIX.md` | Hardcoded `config_TnT66HkFpG4oK4` matches `provider.ts` | **Current and verified** in source; Dashboard still **unverified** |
| `ADMIN_ACCESS.md` | Claim-based admin + script | **Current and verified** in source; project id **requires owner confirmation** |
| `SALE_CAMPAIGNS_IMPLEMENTATION.md`, `PRODUCT_DISCOUNT_IMPLEMENTATION.md`, `SHOPPING_UX_IMPLEMENTATION.md`, `WISHLIST_CART_REPORT.md` | Feature logs aligned with later commits | Treat as **mostly current** implementation notes, not Production proof |
| `PREVIEW_VERIFICATION_PLAN.md` | Preview/Test Firebase plan | **Unverified** whether Preview is still blocked |
| `PAYMENT_UX_REPORT.md`, `PAYMENT_GATEWAY_SHOPPING_AUDIT.md` | UX/audit snapshots | Historical; re-verify against HEAD UI |

**Do not rewrite these files in Phase 2.** Phase 3 should replace `TECHNICAL_OVERVIEW.md` as the architecture spine and mark others historical.

---

## 6. Owner-information questionnaire

Ask only what source cannot prove. **Never request passwords, API secrets, private keys, or full tokens.**

### Access and ownership

1. Who is the primary technical owner and backup for GitHub `boutiquemiyapur/boutique`?  
2. Who owns the Vercel team/project that deploys this repo, and what is the Production Git SHA **currently serving** `abcollectionbyaadya.in`?  
3. Who owns Firebase project(s) used in Production (confirm project ID without pasting keys)?  
4. Who owns the Razorpay LIVE merchant and Cloudinary cloud named in ops (cloud **name** only)?  
5. Who owns the domain registrar (GoDaddy or other) and DNS host?  
6. Are any of the above on a personal account that must be transferred to a business org?

### Production configuration (yes/no or redacted)

7. Does Production `PAYMENTS_LIVE_ENABLED` equal exactly `true`?  
8. Is Preview still intentionally unable to use Firebase/payments (no Test project)?  
9. Is `NODE_OPTIONS=--experimental-require-module` present on the **current** Production deployment?  
10. Confirm webhook URL and that these events are subscribed: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.created`, `refund.processed`, `refund.failed` (names only).  
11. Confirm cron-job.org still calls `GET /api/payments/reconcile` every minute with Bearer `CRON_SECRET`.  
12. Was the previously reported **exposed CRON_SECRET rotated**, both in Vercel **and** the scheduler, followed by a **new** Production deployment? (Yes/No/Date — no token.)  
13. Does Firestore contain a composite index supporting `paymentAttempts.nextCheckAt` inequality + orderBy?  
14. Are Production Firestore rules identical to repo `firestore.rules` at SHA `7a8109d`?  
15. In Admin → Payment & Refund Settings, is execution currently ON or OFF?  
16. Is Razorpay saved checkout config `config_TnT66HkFpG4oK4` still the Dashboard default, and is EMI disabled at account level?

### Operations and recovery

17. What is the Firestore export/backup schedule (if any)?  
18. Where are service-account JSON files stored (path class only, e.g. “offline password manager / not in git”)?  
19. Billing: Vercel plan, Firebase Blaze, Razorpay, Cloudinary, domain auto-renew dates and which card/account pays them.  
20. Who is authorized to approve LIVE refunds and INR 1 smoke tests?  
21. Are there additional admins with `admin: true` besides the boutique operator?  
22. WhatsApp/business phone and public email: confirm they still match `src/config/brand.tsx` (no extra secrets).

---

## 7. Critical handover risks (priority)

| Pri | Risk | Why it blocks a new developer |
| --- | --- | --- |
| P0 | **Docs describe COD as current checkout** | Wrong mental model → broken support, illegal “enable COD” attempts, ignored Razorpay runbooks |
| P0 | **Production SHA and rules unverified vs HEAD** | Local `LIVE_REFUND_EXECUTION_ENABLED=true` may or may not be live; refunds could be unexpectedly enabled or still old |
| P0 | **CRON_SECRET exposure (documented incident, rotation unverified here)** | Privileged reconcile can mutate orders/cart/inventory; stolen bearer until coordinated rotation + redeploy |
| P0 | **Secret locations not in git by design** | Without Vercel/Firebase/Razorpay/Cloudinary access, the site cannot be rebuilt or diagnosed |
| P1 | **No `vercel.json` crons; external scheduler undocumented in README** | New owner may think payments “self-heal” or add Hobby cron (insufficient cadence) |
| P1 | **Missing composite index in repo** | Reconcile queries may fail in a fresh project; Production may rely on an unpublished console index |
| P1 | **Hobby 12/12 functions** | Adding an API file **fails the build** unless endpoints are merged |
| P1 | **Preview isolation** | Copying Production Firebase into Preview is rejected by design; onboarding Preview needs a distinct Test project |
| P1 | **Refund dual-gate + confirmation UX** | Easy to mis-operate; LIVE refunds need both code gate and admin setting |
| P2 | **Scattered Markdown with contradictory refund-gate statements** | Handover reading the wrong file will disable or enable the wrong control |
| P2 | **No professional README / architecture spine** | Onboarding depends on tribal knowledge |
| P2 | **Emulator vs hosted Node 24** | Local tests ≠ Vercel runtime (`jose` / `NODE_OPTIONS`) |
| P2 | **Backups undocumented** | Firestore loss has no in-repo recovery procedure |
| P2 | **Admin claim script needs local service-account file** | Path in `ADMIN_ACCESS.md` is machine-specific |
| P3 | Package name `react-example`, empty README | Confusion in GitHub search and Vercel UI |

Payment/refund safety summary: **new purchases are Razorpay-only in source.** Historical COD remains readable. Refund **initiation** is gated in code and admin settings; reconcile **must not** initiate refunds (`executeRefunds` forced false in cron path). That invariant is source-verified; Production behavior is not.

---

## 8. Export-tooling recommendation (no install this phase)

**Goal:** Prove a professional PDF pipeline before writing final books.

**Smallest safe proof (Phase 3, after approval):**

1. Choose **one** toolchain already likely on Windows or easy to add later: **Pandoc** + a PDF engine (**wkhtmltopdf** or **Typst** or **Prince**), **or** Markdown → HTML print CSS → “Save as PDF”. Avoid adding a heavy docs site generator until the four books exist.  
2. Create a **3-page fixture** (not the real handover):  
   - Page 1: title + **TOC with internal anchors**  
   - Page 2: one **Mermaid or SVG** architecture diagram (export SVG/PNG first if the PDF engine cannot render Mermaid live)  
   - Page 3: a **table**, a **fenced TypeScript block**, an **external https link**, header/footer, **page numbers**  
3. CSS `@page { size: A4; margin: 22mm 18mm 24mm; }` with `h1 { break-before: page; }` except first, `pre, table { break-inside: avoid; }`  
4. Pass criteria: TOC clickable; diagram not clipped; code wraps or paginates without overflow; headers/footers on all pages; page numbers consecutive; external link clickable; print background colors if navy footer samples are used.  
5. **Do not** embed secrets, Production URLs with tokens, or live order data.

This audit does **not** install packages or generate PDFs.

---

## 9. Recommended Phase 3 tasks

Wait for explicit approval before executing.

1. Owner answers §6 (especially Production SHA, cron rotation, refund toggle, rules parity).  
2. Freeze **documentation source of truth** as HEAD `7a8109d` **or** the confirmed Production SHA — if they differ, document both and which book applies to live.  
3. Author Deliverable A from this matrix; **supersede** `TECHNICAL_OVERVIEW.md` COD claims (leave old file as historical or add a banner in Phase 4 — not this phase).  
4. Author Deliverable B (setup) using `.env.example` names only.  
5. Author Deliverable C with a screenshot checklist; capture from local or Production **without** secrets.  
6. Author Deliverable D as a fill-in checklist, not a secret dump.  
7. Run the §8 three-page PDF proof.  
8. Optionally add a single `docs/README.md` index **only after** owner approves creating real docs (still no app code).  
9. Do **not** rotate secrets, deploy, enable refunds, or run LIVE payments as part of documentation.

---

## 10. Audit limitations

- No `git fetch`; GitHub tip not independently confirmed.  
- No Vercel/Firebase/Razorpay/Cloudinary console access in this session.  
- No `npm run lint` / `build` executed in this documentation-only phase (not required to inventory; recommend running in Phase 3 as a freshness check).  
- `.env.local` exists locally and was **not** opened.  
- `@google/genai` and `express` are dependencies; they are not the commerce path of record.

---

**Phase 2 complete.** Awaiting approval to proceed to Phase 3 (write the four professional documents and PDF proof, still without app/Production changes unless separately authorized).
