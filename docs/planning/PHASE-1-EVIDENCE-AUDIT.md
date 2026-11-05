# Phase 1 source of truth audit

**Planning evidence only. Not final manuals.** Inspected 2026-11-04, Asia/Calcutta. Baseline: `main`, commit `7a8109d87088707539eb3c2ba3bff48bfbe985b9`. All 198 tracked files readable. No fetch or hosted-console inspection performed. Existing `docs/documentation-planning/PHASE-2-SOURCE-OF-TRUTH-AUDIT.md` is preserved.

## 1. Evidence boundaries

All implementation findings below are verified against local source, not Production behavior. Deployed commit, IAM, database contents, deployed rules/indexes, merchant configuration, webhook delivery, external scheduler, DNS, billing and ownership remain unverified. No application tests or live financial operations were executed in this phase. PDF publishing checks are reported separately. Source links are relative to this document; line markers refer to this baseline.

## 2. Feature inventory

| Area | Implemented behavior | Source evidence |
|---|---|---|
| Application shell | React SPA, guarded account/admin/checkout views, header/footer, drawers, quick view, size guide, toast feedback, reduced motion | [main.tsx](../../src/main.tsx), [App.tsx](../../src/App.tsx) |
| Homepage | CMS hero carousel, swipe/autoplay and CTA navigation; sale slides; dynamic collection row; product discovery tabs; conditional tailoring promotion | [StorefrontHomePage](../../src/components/home/StorefrontHomePage.tsx), [HeroBanner](../../src/components/home/HeroBanner.tsx), [ShopByCollection](../../src/components/home/ShopByCollection.tsx), [FeaturedGrid](../../src/components/home/FeaturedGrid.tsx) |
| Collection row | Active, populated admin categories in saved order; category image then deterministic matching product media; neutral fallback; lazy thumbnails; native scrolling and canonical category links | [homeCollections](../../src/utils/homeCollections.ts), [categoryData](../../src/utils/categoryData.ts), [ShopByCollection](../../src/components/home/ShopByCollection.tsx) |
| Shop | Category/search/fabric/occasion/size/color/price/stock/handloom filters, sorting, progressive product reveal and mobile filter drawer | [ProductListingPage](../../src/components/shop/ProductListingPage.tsx) |
| Product | Cards, details, quick view, general/color galleries, saved attributes, variants/sizes, stock, MRP/discounts, tailoring, review submission and shopping actions | [ProductDetailPage](../../src/components/product/ProductDetailPage.tsx), [ProductCard](../../src/components/common/ProductCard.tsx), [QuickViewModal](../../src/components/common/QuickViewModal.tsx), [productData](../../src/utils/productData.ts), [productPricing](../../src/utils/productPricing.ts) |
| Campaigns | Time-bounded published campaign index/details, product membership, best eligible offer, banners, expiry and unavailable states | [SaleCampaignPage](../../src/components/sales/SaleCampaignPage.tsx), [useCampaignCatalog](../../src/hooks/useCampaignCatalog.ts), [campaigns service](../../server/sales/campaigns.ts) |
| Identity | Email/password registration/login, persistence choice, password reset/logout, refreshed admin claims | [auth](../../src/firebase/auth.ts), [AuthPage](../../src/components/auth/AuthPage.tsx) |
| Private shopping | Owner-scoped persisted cart/wishlist; catalog-resolved records, variant identity, quantity limits and failure/loading states; guest actions gated | [StoreContext](../../src/context/StoreContext.tsx), [commerceRepository](../../src/services/commerceRepository.ts), [shoppingState](../../src/utils/shoppingState.ts) |
| Checkout | Authenticated address and order preparation, trusted pricing, Razorpay launch/recovery and evidence-based confirmation; no new COD purchases | [CheckoutPage](../../src/components/checkout/CheckoutPage.tsx), [PaymentRecovery](../../src/components/checkout/PaymentRecovery.tsx), [OrderConfirmationPage](../../src/components/checkout/OrderConfirmationPage.tsx), [paymentClient](../../src/services/paymentClient.ts), [disabled COD endpoint](../../api/orders/create.ts) |
| Account/tracking | Profile, addresses, saved measurements, order history, tracking, eligible cancellation requests, buy-again actions | [CustomerAccountPage](../../src/components/account/CustomerAccountPage.tsx), [OrderTrackingPage](../../src/components/tracking/OrderTrackingPage.tsx) |
| Public content | About, tailoring guide, contact form/enquiries, WhatsApp links and six policy pages; policy text is not proof of owner/legal approval | [pages](../../src/components/pages/), [contactMessageRepository](../../src/services/contactMessageRepository.ts), [FloatingWhatsAppButton](../../src/components/common/FloatingWhatsAppButton.tsx) |
| SEO | Route metadata/structured data/canonicals, sitemap and restricted-route noindex headers | [SeoManager](../../src/components/common/SeoManager.tsx), [seo config](../../src/config/seo.ts), [sitemap](../../api/sitemap.ts), [Vercel config](../../vercel.json) |
| Admin catalog | Product/media/options/pricing, category order/visibility, SKU reservations, exact variant inventory and stale-version checks | [ProductEditor](../../src/components/admin/ProductEditor.tsx), [InventoryManager](../../src/components/admin/InventoryManager.tsx), [cmsRepository](../../src/services/cmsRepository.ts) |
| Admin commerce | Dashboard/customer/order views, fulfilment/tracking, cancellation decisions, fresh refund review/confirmation, refund enablement/history | [AdminPortalPage](../../src/components/admin/AdminPortalPage.tsx), [AdminOrders](../../src/components/admin/AdminOrders.tsx), [AdminCancellationPanel](../../src/components/admin/AdminCancellationPanel.tsx), [AdminRefundActions](../../src/components/admin/AdminRefundActions.tsx), [AdminRefundSettings](../../src/components/admin/AdminRefundSettings.tsx) |
| Admin CMS | Banners, home/about/contact content, enquiries, low-stock threshold, checkout charges, campaign editing/assignment/preview/transitions | [AdminPortalPage](../../src/components/admin/AdminPortalPage.tsx), [CustomerEnquiriesPanel](../../src/components/admin/CustomerEnquiriesPanel.tsx), [SaleCampaignManager](../../src/components/admin/SaleCampaignManager.tsx) |
| Explicit limitation | Newsletter submission shows that delivery is unconfigured; no actual mailing success | [StorefrontHomePage](../../src/components/home/StorefrontHomePage.tsx#L13) |

### Current reachability versus repository presence

[StorefrontHomePage](../../src/components/home/StorefrontHomePage.tsx) determines current homepage composition. `CategoryShowcase`, `ArtisanStory`, `CustomerReviews` and `InstagramLookbook` exist but are not imported there. Their sample content is not a current homepage feature. [mockProducts](../../src/data/mockProducts.ts) is not evidence of Production inventory. The anonymous-auth flag exported by [Firebase config](../../src/firebase/config.ts) is not proof of an implemented/enabled anonymous sign-in workflow.

## 3. Architecture and routes

- Bootstrap: [main.tsx](../../src/main.tsx) mounts [App](../../src/App.tsx), which composes guarded views and global UI.
- State: [StoreContext](../../src/context/StoreContext.tsx) coordinates auth, owner-scoped shopping, catalog/CMS subscriptions, filters, navigation and API clients. This uses custom History API routing, not React Router.
- Browser data: [commerceRepository](../../src/services/commerceRepository.ts), [cmsRepository](../../src/services/cmsRepository.ts), [contactMessageRepository](../../src/services/contactMessageRepository.ts) use Firebase SDK operations.
- Shared hooks: [campaign hydration/expiry](../../src/hooks/useCampaignCatalog.ts), [body scroll locking](../../src/hooks/useBodyScrollLock.ts), [navigation positioning](../../src/hooks/useNavigationScroll.ts).
- Trusted backend: [HTTP/auth](../../server/payments/http.ts), [validation/rate limits](../../server/payments/validation.ts), [environment isolation](../../server/payments/environment.ts), [payments](../../server/payments/service.ts), [checkout](../../server/payments/checkout.ts), [cancellation/refunds](../../server/orders/cancellation.ts), [fulfilment](../../server/orders/fulfil.ts), [campaigns](../../server/sales/campaigns.ts).
- Shared types/normalization: [types](../../src/types/index.ts), [productData](../../src/utils/productData.ts), [pricing](../../src/utils/productPricing.ts), [payment evidence](../../src/utils/paymentState.ts), [refund types](../../src/types/refundManagement.ts).

Route parser and URL generation: [StoreContext](../../src/context/StoreContext.tsx#L194). Component mapping and guards: [App](../../src/App.tsx).

| URL | Purpose / access |
|---|---|
| `/` | Public homepage |
| `/shop`, `/collections/{slug}` | Public shared listing/category filter |
| `/sale`, `/sale/{slug}` | Eligible public campaigns |
| `/product/{id}` | Public product details |
| `/cart`, `/wishlist` | Private shopping UI with authentication/data gating |
| `/checkout`, `/account` | Guarded customer views |
| `/orders/{id}`, `/order-confirmation/{id}` | Tracking/confirmation UI; owner access enforced by backend/rules |
| `/admin` | Guarded custom-claim admin |
| `/login`, `/register`, `/forgot-password` | Identity forms |
| `/about`, `/contact`, `/tailoring` | Public content |
| `/shipping`, `/returns`, `/cancellation`, `/privacy`, `/terms`, `/cookies` | Policy pages |
| `/404`, unmatched paths | Not-found view |

The category ref/snapshot supports categories loaded after initial history-listener registration. Preserve deep links and SPA rewrites. All component, hook, utility and server files are enumerated in the appendix below.

## 4. Complete API inventory

Twelve physical API files plus one rewritten admin URL. [prepare](../../server/payments/http.ts) defaults to POST; auth uses revoked-token verification and optional trusted admin claim. [validation](../../server/payments/validation.ts) provides request limits/rate limiting. Error families include validation, auth/admin, method, conflicts, rate limiting and configuration/provider failure; the final API reference needs per-action exact schemas and codes.

| Route | Method | Purpose, auth and side effects | Source |
|---|---|---|---|
| `/api/payments/create-order` | POST | Customer; create/recover idempotent intent, trusted pricing, inventory reservation/deduction, canonical and provider order | [handler](../../api/payments/create-order.ts) |
| `/api/payments/verify` | POST | Owner + Checkout signature; provider lookup and synchronization of payment/reservation/refunds/eligible cart cleanup | [handler](../../api/payments/verify.ts) |
| `/api/payments/status` | POST | Owner; reconciliation and refund sync. Can capture/synchronize, release inventory or update cart; not a read-only probe | [handler](../../api/payments/status.ts) |
| `/api/payments/webhook` | POST | Raw-body provider HMAC; deduplicate event, look up provider evidence and synchronize payment/refund observation | [handler](../../api/payments/webhook.ts) |
| `/api/payments/reconcile` | GET | Timing-safe bearer CRON_SECRET; process up to five due attempts, reconcile payment and observe refunds, update queue. GET has side effects | [handler](../../api/payments/reconcile.ts) |
| `/api/orders/create` | All return 410 | Legacy COD creation disabled; no new orders | [handler](../../api/orders/create.ts) |
| `/api/orders/fulfil` | POST | Admin; validate fulfilment status/tracking and supported legacy canonicalization | [handler](../../api/orders/fulfil.ts) |
| `/api/orders/cancellation` | POST | Customer for request, admin for quote/approve/reject/retryRefund/reviewRefund/executeRefund; financial effects gated by action and fresh confirmation | [handler](../../api/orders/cancellation.ts) |
| `/api/admin/refund-settings` | POST | Admin; status/history or revision-checked enablement change with audit history | [handler](../../api/admin/refund-settings.ts) |
| `/api/cloudinary/sign` | POST | Admin; validate folder/record ID, rate limit and issue upload signature; asset upload is separate | [handler](../../api/cloudinary/sign.ts) |
| `/api/sales` | GET, POST | Public eligible campaign list/slug; POST resolves prices for up to 100 product IDs. Public path does not mutate campaigns | [handler](../../api/sales.ts) |
| `/api/admin/sale-campaigns` | POST rewrite | Admin independently authorized; list/assignments/save/assign/transition, revisions and transactional indexes | [shared handler](../../server/sales/adminHandler.ts), [rewrite](../../vercel.json) |
| `/api/sitemap`, `/sitemap.xml` | GET | Public XML based on category/product paths with fallback/cache | [handler](../../api/sitemap.ts), [rewrite](../../vercel.json) |

The admin marker selects a handler, never grants permission. The sales rewrite avoids a thirteenth deployed function. Evidence: [sales entrypoint](../../api/sales.ts), [function guard](../../scripts/check-vercel-function-budget.mjs).

## 5. Firebase identity, schema, rules and indexes

[auth.ts](../../src/firebase/auth.ts) implements email/password identity, local/session persistence, password reset and refreshed tokens. `admin: true` comes from trusted custom claims, not a writable profile role. [Claim script](../../scripts/set-admin-claim.mjs) requires external Admin credentials and has a fallback project: operators must explicitly verify target before running it. Provider enablement, authorized domains, IAM and actual members remain owner/Production questions.

[Firebase config](../../src/firebase/config.ts) is gated by build validation. [Environment validator](../../server/payments/environment.ts) pairs browser/server project and API-key configuration, separates test from Production, and refuses emulator environment injection in normal server validation. SDK initialization does not prove a successful hosted connection.

Domain payloads often sit under `data` with duplicated routing/index/control fields. The final schema must reconcile [types](../../src/types/index.ts), serializers and transaction writes, not types alone.

| Path | Purpose / client permissions | Write/read evidence |
|---|---|---|
| `products/{id}` | Public read/admin write; catalog data, SKU/category/status and inventoryVersion | [CMS repository](../../src/services/cmsRepository.ts) |
| `productSkus/{key}` | Admin-only atomic SKU uniqueness reservation | [CMS repository](../../src/services/cmsRepository.ts) |
| `categories/{id}` | Public read/admin write; name, stable slug, image, active, sort order | [category normalization](../../src/utils/categoryData.ts) |
| `coupons/{code}` | Public read/admin write; trusted checkout revalidates | [checkout](../../server/payments/checkout.ts) |
| `settings/admin` | Public low-stock and checkout charges; never put secrets here | [CMS repository](../../src/services/cmsRepository.ts) |
| `banners/{id}`, `siteContent/home`, `about/main`, `contact/main` | Public CMS reads/admin writes | [CMS repository](../../src/services/cmsRepository.ts) |
| `contactMessages/{id}` | Strictly validated public create; admin-only read/update/delete | [enquiry repository](../../src/services/contactMessageRepository.ts) |
| `users/{uid}` | Owner profile/limited updates, admin access; no owner role escalation | [commerce repository](../../src/services/commerceRepository.ts) |
| `customers/{id}` | Legacy/admin customer records; admin browser access | [CMS repository](../../src/services/cmsRepository.ts) |
| `carts/{uid}`, `wishlists/{uid}` | Owner-scoped selections; constrained owner mutation; admin access; server checkout metadata may coexist | [commerce repository](../../src/services/commerceRepository.ts) |
| `orders/{id}` | Canonical wrapped order/customer/payment fields; owner/admin read, no client create/update/delete | [payment service](../../server/payments/service.ts) |
| `users/{uid}/orders/{id}` | Legacy history; owner/admin read, trusted canonical migration only | [fulfilment](../../server/orders/fulfil.ts) |
| `reviews/{id}` | Public read; own signed-in create with verifiedBuyer false; constrained owner edits/admin access | [commerce repository](../../src/services/commerceRepository.ts) |
| `checkoutRequests/{id}` | Server-only intent fingerprint, purchased/cart snapshot and cleanup state | [payment service](../../server/payments/service.ts) |
| `paymentAttempts/{id}` | Server-only provider mapping, attempt state and nextCheckAt queue | [payment service](../../server/payments/service.ts) |
| `paymentEvents/{hash}` | Server-only webhook idempotency/hash/refund-observer state | [webhook](../../api/payments/webhook.ts) |
| `inventoryReservations/{id}`, `inventoryMovements/{id}` | Server-only reserve/consume/release/restore state and movement audit | [payment service](../../server/payments/service.ts), [inventory](../../server/orders/inventory.ts) |
| `paymentRateLimits/{id}` | Server-only request buckets | [validation](../../server/payments/validation.ts) |
| `cancellationAudits/{id}` | Server-only cancellation/refund review/action audit | [cancellation service](../../server/orders/cancellation.ts) |
| `refundSettings/control`, `refundSettings/control/history/{id}` | API-only effective enablement/revision/history; no browser access | [refund settings](../../server/orders/refundSettings.ts) |
| `refundReviews/{id}` | Server-only expiring revision-bound execution review | [cancellation service](../../server/orders/cancellation.ts) |
| `saleCampaigns/{id}`, `saleCampaigns/{id}/products/{productId}` | Admin read or eligible published/time-bound public read; all browser writes denied | [campaign service](../../server/sales/campaigns.ts) |
| `saleCampaignSlugs/{slug}` | Admin read/server writes; slug reservation | [campaign service](../../server/sales/campaigns.ts) |
| `saleProductAssignments/{productId}`, `saleCampaignControl/published` | Server-only efficient membership/publication index | [campaign service](../../server/sales/campaigns.ts) |

Permission statements above derive from [firestore.rules](../../firestore.rules). Recursive orders collection-group rule grants admin read, not financial writes. Admin SDK bypasses client rules, so HTTP/service authorization must be documented separately. Public readability of inactive product documents is not equivalent to frontend active filtering; do not imply document confidentiality from UI visibility.

[firestore.indexes.json](../../firestore.indexes.json) has no composite index declarations and defines ascending `data.id` overrides for orders collection and collection-group scopes. This is not proof of deployed index parity or that every query was dynamically exercised. [firebase.json](../../firebase.json) selects rules/index files and [storage.rules](../../storage.rules). Storage rules allow public reads/admin writes on specified asset paths; they do not govern Cloudinary assets even though a Storage SDK instance exists.

## 6. Payment, inventory, cancellation and refund workflows

1. **Create:** authenticated intent and selections are checked against current products, campaign prices, coupons/settings, options and stock. Money is calculated in paise. Customer+intent identity/fingerprint prevents conflicting replay. Order, stock deduction, reservation, movement and attempt records are transactional; the initial reservation is 15 minutes. Provider creation runs outside the transaction; uncertainty requires recovery/review, not blind duplication. Sources: [checkout](../../server/payments/checkout.ts), [service create](../../server/payments/service.ts#L24), [validation](../../server/payments/validation.ts).
2. **Verify:** browser success, route entry, order existence, payment ID and HTTP success are not capture authority. Server verifies signature and mapping, fetches provider evidence and checks amount/currency/order/payment identity. Captured/refunded provider evidence drives durable outcomes. Authorized payments may require capture during reconciliation. Sources: [service verify/sync](../../server/payments/service.ts#L150), [provider](../../server/payments/provider.ts), [UI evidence helpers](../../src/utils/paymentState.ts).
3. **Webhook:** raw bytes are HMAC-verified before parsing. Supported events: payment.authorized, payment.captured, payment.failed, order.paid, refund.created, refund.processed, refund.failed. Event ID/hash supports idempotency/conflict rejection. Provider lookup establishes checkout mapping. Refund observation is durably retryable until done. Source: [webhook](../../api/payments/webhook.ts).
4. **Reconcile:** owner status requests and scheduler requests may change state. Scheduled GET accepts bearer secret and handles up to five due attempts; nextCheckAt is updated. Source asks for at least once per minute but [vercel.json](../../vercel.json) contains no cron declaration. Provider/cadence/backlog monitoring remain unverified. Refund recovery observes existing evidence and does not initiate/retry funds. Sources: [endpoint](../../api/payments/reconcile.ts), [service reconcile](../../server/payments/service.ts#L202).
5. **Inventory/late capture:** captured payment consumes a reservation; eligible expired reservations restore stock. Late capture after release/restoration/cancellation sets review flags rather than silently authorizing fulfilment. Sources: [apply/release](../../server/payments/service.ts#L110), [inventory](../../server/orders/inventory.ts), [fulfilment](../../server/orders/fulfil.ts).
6. **Cart cleanup:** durable eligible capture marks cleanup pending; server subtracts purchased snapshot lines in a separate transaction. Failure remains retryable and cannot demote a paid order. Sources: [recoverCart](../../server/payments/service.ts#L159), [cartCleanup](../../server/payments/cartCleanup.ts).
7. **Cancellation:** owner request is eligibility-checked; admin quote and decisions revalidate provider/order state and record restoration/audit outcomes. Sources: [cancellation service](../../server/orders/cancellation.ts), [stage eligibility](../../src/utils/cancellationPolicy.ts).
8. **Refund:** code gate currently true, but execution also requires validated persisted admin settings. A fresh expiring review binds payment, amount, state and settings revision; explicit confirmation revalidates before provider execution. Pending/unknown outcomes require evidence inspection. Legacy retryRefund returns REFUND_CONFIRMATION_REQUIRED. Sources: [code gate](../../server/orders/refundPolicy.ts), [settings](../../server/orders/refundSettings.ts), [review/confirm](../../server/orders/cancellation.ts#L200).
9. **Manual/external refunds:** trusted provider refund identity/amount/status evidence is synchronized, distinguishing processed and pending funds. Sources: [refundEvidence](../../server/payments/refundEvidence.ts), [syncRefund](../../server/orders/cancellation.ts#L259).

These source findings do not establish LIVE merchant capture settings, webhook delivery, settlements, effective admin toggle or any successful Production payment/refund.

## 7. Cloudinary architecture

[mediaUploadService](../../src/services/mediaUploadService.ts) accepts JPEG/PNG/WebP up to 8 MB, gets a Firebase token, calls admin signing, uploads directly to Cloudinary with progress and returns secure URL/public ID/metadata. [sign handler](../../api/cloudinary/sign.ts) verifies token/admin, validates record ID and products/banners/about folders, rate limits via Firestore, then signs timestamp/folder/public ID with server-only credentials. [MediaUploader](../../src/components/admin/MediaUploader.tsx) supplies UI and [CMS repository](../../src/services/cmsRepository.ts) saves references.

Reference replacement is not evidence of hosted asset deletion. Do not promise an automated Cloudinary deletion lifecycle without an implemented deletion path. Account restrictions, quota, orphan retention and recovery policy require owner confirmation. Thumbnail optimization/fallback/lazy loading: [homeCollections](../../src/utils/homeCollections.ts), [ProductImage](../../src/components/common/ProductImage.tsx).

## 8. Admin permissions and operating boundaries

[AdminPortalPage](../../src/components/admin/AdminPortalPage.tsx) declares dashboard, products, categories, orders, customers, inventory, banners, content, contact, about, enquiries, settings and campaigns tabs. Refund controls are included in settings/commerce. [App](../../src/App.tsx) guards entry; [auth](../../src/firebase/auth.ts) refreshes trusted claims; [rules](../../firestore.rules) protect browser operations; [HTTP auth](../../server/payments/http.ts) protects server APIs.

Category schema supports images but the current category table is not a full image-management system. Categories in use cannot simply be deleted. Sources: [category manager](../../src/components/admin/AdminPortalPage.tsx), [deleteCategory](../../src/services/cmsRepository.ts).

Admin loading invokes legacy-order migration through repository/trusted API paths. Opening the dashboard is therefore not a guaranteed read-only inspection. Sources: [reload](../../src/components/admin/AdminPortalPage.tsx#L40), [migrateLegacyOrdersForAdmin](../../src/services/cmsRepository.ts), [fulfilment](../../server/orders/fulfil.ts). Personnel permissions, financial approval policy and staff procedures remain owner questions; code capability is not business authorization.

## 9. Deployment and maintenance dependencies

- [package.json](../../package.json) declares React 19, TypeScript 5.8 range, Vite 6, Tailwind 4, Firebase client/Admin, motion, lucide and supporting libraries. [package-lock.json](../../package-lock.json) records resolution. Declared dependencies alone do not prove active feature use; notably AI/Express dependencies must not imply an active AI backend.
- `npm.cmd run dev` starts Vite frontend, not Vercel API functions. `lint` is TypeScript noEmit; `build` runs function-budget guard then Vite; `preview` serves static output, not a complete financial backend. Sources: [scripts](../../package.json), [vite.config](../../vite.config.ts).
- Twelve physical functions meet the local guard's 12-function budget. Keep shared handlers outside api/. Hosting plan/current limits still need confirmation. Source: [guard](../../scripts/check-vercel-function-budget.mjs).
- Admin-sales rewrite precedes sitemap/SPA catch-all; restricted pages have noindex headers. Server TS imports use explicit .js extensions. Sources: [Vercel config](../../vercel.json), [sales entrypoint](../../api/sales.ts).
- Production deployment scope selects live mode; live payment enablement and credentials must pass validation. Non-production Firebase must be distinct. Source: [environment validator](../../server/payments/environment.ts).
- Emulator tests use a dedicated demo configuration. Java was not detected on PATH in the assessment; separately installed Java/runtime path remains possible. Sources: [emulator config](../../firebase.payments.test.json), [runner](../../scripts/payment-emulator-runner.mjs).
- Existing suites cover payments/environment/webhook/client/presentation, refunds, cancellation, pricing, catalog/inventory, gallery, shopping, campaigns and collection UI. Browser fixtures use local service boundaries. Test existence is not a new passing result. Sources: [commands](../../package.json), [scripts directory](../../scripts/).
- Claim scripts mutate identity and have fallback target selection. The `clean` script uses a destructive Unix-style command; Windows onboarding should not copy it without platform review. Sources: [claim script](../../scripts/set-admin-claim.mjs), [package scripts](../../package.json).
- GitHub location, Vercel team/plan, domains/DNS, scheduler provider, billing, backup/restore and credential rotation need owner/hosted confirmation. No repository fact proves ownership.

## 10. Existing documentation drift

| Item | Finding | Current authority / action |
|---|---|---|
| [TECHNICAL_OVERVIEW](../../TECHNICAL_OVERVIEW.md#L157) | COD-only checkout and no-Razorpay statements are obsolete | Replace during final authoring using [disabled COD API](../../api/orders/create.ts) and [payment service](../../server/payments/service.ts) |
| [PAYMENT_CART_CLEANUP_PROPOSAL](../../PAYMENT_CART_CLEANUP_PROPOSAL.md) | Proposal status must not imply cleanup is absent today | Current [recoverCart](../../server/payments/service.ts#L159) is implemented |
| [CLOUDINARY_SETUP](../../CLOUDINARY_SETUP.md) | Older deployment/env observations are timestamped history, not today's hosted evidence | Reverify deployed runtime separately; current [signer](../../api/cloudinary/sign.ts) |
| [SALE_CAMPAIGNS_IMPLEMENTATION](../../SALE_CAMPAIGNS_IMPLEMENTATION.md) | Historical 13-function failure is not current function count | Shared [sales](../../api/sales.ts), [rewrite](../../vercel.json), [12-file guard](../../scripts/check-vercel-function-budget.mjs) |
| [ADMIN_REFUND_MANAGEMENT_IMPLEMENTATION](../../ADMIN_REFUND_MANAGEMENT_IMPLEMENTATION.md) | Historical prepared/not-deployed/test claims cannot establish effective Production enablement today | [Code gate](../../server/orders/refundPolicy.ts) plus [persisted settings](../../server/orders/refundSettings.ts) plus deployed SHA |
| [README](../../README.md) | Minimal entrypoint, insufficient developer onboarding | Add links only in approved final-authoring phase |
| Existing docs/documentation-planning audit | Prior local evidence, not current hosted verification | Preserved unchanged; this audit is dated separately |

## 11. Missing owner information and risk register

1. Approved deployed SHA, Vercel team/project/runtime/plan/environment scopes and rollback access.
2. GitHub ownership, protections, maintainers and transfer rights.
3. Firebase Production/test owners, IAM, auth providers/domains and deployed rule/index parity.
4. Razorpay merchant owner, mode/capture setup, webhook events/delivery, refund policy and responsible staff.
5. External scheduler provider/cadence/auth delivery/alerts/backlog handling. Reconcile capacity is bounded per invocation.
6. Cloudinary owner, upload restrictions, quota, orphan/deletion/retention and recovery policy.
7. Registrar/DNS operator, billing/renewal dates/responsibility and emergency contacts.
8. Backup/restore coverage, recovery objectives, credential rotation and access-loss procedures.
9. Approved staff workflows, privacy-safe screenshots and legal/operational policies.
10. Confirm intentionally unconfigured newsletter and dormant sample components stay excluded.

Do not request secret values in chat or embed credentials in manuals. Reconcile/status endpoints can mutate financial state; GET is not a safety guarantee. Admin loading can trigger migration. Database public reads and UI active filtering are different boundaries.

## 12. Coverage and next verification gate

This is a source inventory and targeted workflow audit, not security certification or dynamic test coverage. Final authoring needs field-by-field request/response/error references, detailed schema write contracts, isolated test execution, and owner responses. No historical passing test claim is promoted to a new result. PDF proof results are recorded in the supporting verification report after actual export and render review.

## Appendix A. Environment names only

No local secret configuration was read. This includes deploy-time, platform, build-derived and test/tool names, not a flat list of mandatory Production settings. VITE names are browser-visible; never prefix private credentials with VITE_. Full defaults/requiredness/scope matrix belongs in final authoring.

| Name | Consumer or declared example |
|---|---|
| `CLOUDINARY_API_KEY` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts) |
| `CLOUDINARY_API_SECRET` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts) |
| `CLOUDINARY_CLOUD_NAME` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts) |
| `CRON_SECRET` | [.env.example](../../.env.example), [api/payments/reconcile.ts](../../api/payments/reconcile.ts), [scripts/refund-management-api.test.mjs](../../scripts/refund-management-api.test.mjs) |
| `DEV` | [src/firebase/auth.ts](../../src/firebase/auth.ts) |
| `DISABLE_HMR` | [vite.config.ts](../../vite.config.ts) |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts), [server/payments/environment.ts](../../server/payments/environment.ts), [server/payments/http.ts](../../server/payments/http.ts) |
| `FIREBASE_ADMIN_PRIVATE_KEY` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts), [scripts/cloudinary-sign.test.ts](../../scripts/cloudinary-sign.test.ts), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts), [server/payments/http.ts](../../server/payments/http.ts) |
| `FIREBASE_ADMIN_PROJECT_ID` | [.env.example](../../.env.example), [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts), [scripts/set-admin-claim.mjs](../../scripts/set-admin-claim.mjs), [server/payments/environment.ts](../../server/payments/environment.ts), [server/payments/http.ts](../../server/payments/http.ts) |
| `FIREBASE_AUTH_EMULATOR_HOST` | [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIREBASE_PRODUCTION_PROJECT_ID` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIREBASE_PRODUCTION_WEB_API_KEY` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIREBASE_STORAGE_EMULATOR_HOST` | [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIREBASE_TEST_PROJECT_ID` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIREBASE_TEST_WEB_API_KEY` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `FIRESTORE_EMULATOR_HOST` | [scripts/cart-cancellation-refund-emulator.test.ts](../../scripts/cart-cancellation-refund-emulator.test.ts), [scripts/payment-emulator.test.ts](../../scripts/payment-emulator.test.ts), [scripts/payment-rules.test.mjs](../../scripts/payment-rules.test.mjs), [scripts/product-pricing-emulator.test.ts](../../scripts/product-pricing-emulator.test.ts), [scripts/sale-campaigns-emulator.test.ts](../../scripts/sale-campaigns-emulator.test.ts), [scripts/shopping-emulator.test.mjs](../../scripts/shopping-emulator.test.mjs), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `GALLERY_BROWSER_EXECUTABLE` | [scripts/home-collections-browser.test.mjs](../../scripts/home-collections-browser.test.mjs), [scripts/product-gallery-browser.test.mjs](../../scripts/product-gallery-browser.test.mjs), [scripts/product-pricing-browser.test.mjs](../../scripts/product-pricing-browser.test.mjs), [scripts/sale-campaigns-browser.test.mjs](../../scripts/sale-campaigns-browser.test.mjs) |
| `GOOGLE_APPLICATION_CREDENTIALS` | [scripts/set-admin-claim.mjs](../../scripts/set-admin-claim.mjs) |
| `NODE_OPTIONS` | [.env.example](../../.env.example) |
| `PAYMENTS_LIVE_ENABLED` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `RAZORPAY_KEY_ID` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `RAZORPAY_KEY_SECRET` | [.env.example](../../.env.example), [api/payments/verify.ts](../../api/payments/verify.ts), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `RAZORPAY_WEBHOOK_SECRET` | [.env.example](../../.env.example), [api/payments/webhook.ts](../../api/payments/webhook.ts), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [scripts/payment-webhook.test.mjs](../../scripts/payment-webhook.test.mjs), [scripts/refund-management-api.test.mjs](../../scripts/refund-management-api.test.mjs), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `VERCEL` | [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts) |
| `VERCEL_ENV` | [server/payments/environment.ts](../../server/payments/environment.ts) |
| `VITE_FIREBASE_API_KEY` | [.env.example](../../.env.example), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_APP_ID` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_AUTH_DOMAIN` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_ENABLED` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_ENABLE_ANONYMOUS_AUTH` | [.env.example](../../.env.example), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_ENV_VALIDATED` | [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_PROJECT_ID` | [.env.example](../../.env.example), [api/sitemap.ts](../../api/sitemap.ts), [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |
| `VITE_FIREBASE_STORAGE_BUCKET` | [.env.example](../../.env.example), [server/payments/environment.ts](../../server/payments/environment.ts), [src/firebase/config.ts](../../src/firebase/config.ts) |

Groups: browser Firebase; server Admin credentials; Production/test project and web-key isolation pins; Razorpay/live enablement; Cloudinary signing; CRON_SECRET; Vercel-injected context; emulator/test/browser tools; NODE_OPTIONS, DISABLE_HMR and GOOGLE_APPLICATION_CREDENTIALS. DEV is a Vite built-in; VITE_FIREBASE_ENV_VALIDATED is build-derived, not an operator secret.

## Appendix B. Complete application source inventory

File presence does not prove route reachability or executed test coverage.

### src

- [src/App.tsx](../../src/App.tsx)
- [src/components/account/CustomerAccountPage.tsx](../../src/components/account/CustomerAccountPage.tsx)
- [src/components/admin/AdminCancellationPanel.tsx](../../src/components/admin/AdminCancellationPanel.tsx)
- [src/components/admin/AdminOrders.tsx](../../src/components/admin/AdminOrders.tsx)
- [src/components/admin/AdminPortalPage.tsx](../../src/components/admin/AdminPortalPage.tsx)
- [src/components/admin/AdminRefundActions.tsx](../../src/components/admin/AdminRefundActions.tsx)
- [src/components/admin/AdminRefundSettings.tsx](../../src/components/admin/AdminRefundSettings.tsx)
- [src/components/admin/CustomerEnquiriesPanel.tsx](../../src/components/admin/CustomerEnquiriesPanel.tsx)
- [src/components/admin/InventoryManager.tsx](../../src/components/admin/InventoryManager.tsx)
- [src/components/admin/MediaUploader.tsx](../../src/components/admin/MediaUploader.tsx)
- [src/components/admin/ProductEditor.tsx](../../src/components/admin/ProductEditor.tsx)
- [src/components/admin/RefundConfirmationDialog.tsx](../../src/components/admin/RefundConfirmationDialog.tsx)
- [src/components/admin/SaleCampaignManager.tsx](../../src/components/admin/SaleCampaignManager.tsx)
- [src/components/auth/AuthPage.tsx](../../src/components/auth/AuthPage.tsx)
- [src/components/cart/CartDrawer.tsx](../../src/components/cart/CartDrawer.tsx)
- [src/components/cart/CartPage.tsx](../../src/components/cart/CartPage.tsx)
- [src/components/checkout/CheckoutPage.tsx](../../src/components/checkout/CheckoutPage.tsx)
- [src/components/checkout/OrderConfirmationPage.tsx](../../src/components/checkout/OrderConfirmationPage.tsx)
- [src/components/checkout/PaymentRecovery.tsx](../../src/components/checkout/PaymentRecovery.tsx)
- [src/components/common/CancellationStatus.tsx](../../src/components/common/CancellationStatus.tsx)
- [src/components/common/FloatingWhatsAppButton.tsx](../../src/components/common/FloatingWhatsAppButton.tsx)
- [src/components/common/Loading.tsx](../../src/components/common/Loading.tsx)
- [src/components/common/OrderStatusBadge.tsx](../../src/components/common/OrderStatusBadge.tsx)
- [src/components/common/ProductCard.tsx](../../src/components/common/ProductCard.tsx)
- [src/components/common/ProductImage.tsx](../../src/components/common/ProductImage.tsx)
- [src/components/common/ProductOptions.tsx](../../src/components/common/ProductOptions.tsx)
- [src/components/common/QuickViewModal.tsx](../../src/components/common/QuickViewModal.tsx)
- [src/components/common/SeoManager.tsx](../../src/components/common/SeoManager.tsx)
- [src/components/common/ShoppingConnectionNotice.tsx](../../src/components/common/ShoppingConnectionNotice.tsx)
- [src/components/common/SizeGuideModal.tsx](../../src/components/common/SizeGuideModal.tsx)
- [src/components/common/Skeleton.tsx](../../src/components/common/Skeleton.tsx)
- [src/components/common/ToastContainer.tsx](../../src/components/common/ToastContainer.tsx)
- [src/components/common/WishlistDrawer.tsx](../../src/components/common/WishlistDrawer.tsx)
- [src/components/common/WishlistPage.tsx](../../src/components/common/WishlistPage.tsx)
- [src/components/common/WishlistReferenceNotice.tsx](../../src/components/common/WishlistReferenceNotice.tsx)
- [src/components/home/ArtisanStory.tsx](../../src/components/home/ArtisanStory.tsx)
- [src/components/home/CategoryShowcase.tsx](../../src/components/home/CategoryShowcase.tsx)
- [src/components/home/CustomerReviews.tsx](../../src/components/home/CustomerReviews.tsx)
- [src/components/home/CustomTailoringBanner.tsx](../../src/components/home/CustomTailoringBanner.tsx)
- [src/components/home/FeaturedGrid.tsx](../../src/components/home/FeaturedGrid.tsx)
- [src/components/home/HeroBanner.tsx](../../src/components/home/HeroBanner.tsx)
- [src/components/home/InstagramLookbook.tsx](../../src/components/home/InstagramLookbook.tsx)
- [src/components/home/ShopByCollection.tsx](../../src/components/home/ShopByCollection.tsx)
- [src/components/home/StorefrontHomePage.tsx](../../src/components/home/StorefrontHomePage.tsx)
- [src/components/layout/Footer.tsx](../../src/components/layout/Footer.tsx)
- [src/components/layout/Header.tsx](../../src/components/layout/Header.tsx)
- [src/components/pages/AboutArtisansPage.tsx](../../src/components/pages/AboutArtisansPage.tsx)
- [src/components/pages/ContactConciergePage.tsx](../../src/components/pages/ContactConciergePage.tsx)
- [src/components/pages/StaticPage.tsx](../../src/components/pages/StaticPage.tsx)
- [src/components/pages/TailoringGuidePage.tsx](../../src/components/pages/TailoringGuidePage.tsx)
- [src/components/product/ProductDetailPage.tsx](../../src/components/product/ProductDetailPage.tsx)
- [src/components/sales/SaleCampaignPage.tsx](../../src/components/sales/SaleCampaignPage.tsx)
- [src/components/sales/SaleOfferBadge.tsx](../../src/components/sales/SaleOfferBadge.tsx)
- [src/components/shop/ProductListingPage.tsx](../../src/components/shop/ProductListingPage.tsx)
- [src/components/tracking/OrderTrackingPage.tsx](../../src/components/tracking/OrderTrackingPage.tsx)
- [src/config/brand.tsx](../../src/config/brand.tsx)
- [src/config/seo.ts](../../src/config/seo.ts)
- [src/context/StoreContext.tsx](../../src/context/StoreContext.tsx)
- [src/data/initialData.ts](../../src/data/initialData.ts)
- [src/data/mockProducts.ts](../../src/data/mockProducts.ts)
- [src/firebase/auth.ts](../../src/firebase/auth.ts)
- [src/firebase/config.ts](../../src/firebase/config.ts)
- [src/hooks/useBodyScrollLock.ts](../../src/hooks/useBodyScrollLock.ts)
- [src/hooks/useCampaignCatalog.ts](../../src/hooks/useCampaignCatalog.ts)
- [src/hooks/useNavigationScroll.ts](../../src/hooks/useNavigationScroll.ts)
- [src/index.css](../../src/index.css)
- [src/main.tsx](../../src/main.tsx)
- [src/services/cancellationClient.ts](../../src/services/cancellationClient.ts)
- [src/services/cmsRepository.ts](../../src/services/cmsRepository.ts)
- [src/services/commerceRepository.ts](../../src/services/commerceRepository.ts)
- [src/services/contactMessageRepository.ts](../../src/services/contactMessageRepository.ts)
- [src/services/mediaUploadService.ts](../../src/services/mediaUploadService.ts)
- [src/services/paymentClient.ts](../../src/services/paymentClient.ts)
- [src/services/refundManagementClient.ts](../../src/services/refundManagementClient.ts)
- [src/services/saleCampaignClient.ts](../../src/services/saleCampaignClient.ts)
- [src/types/index.ts](../../src/types/index.ts)
- [src/types/refundManagement.ts](../../src/types/refundManagement.ts)
- [src/utils/cancellationPolicy.ts](../../src/utils/cancellationPolicy.ts)
- [src/utils/categoryData.ts](../../src/utils/categoryData.ts)
- [src/utils/checkoutTotals.ts](../../src/utils/checkoutTotals.ts)
- [src/utils/firestoreData.ts](../../src/utils/firestoreData.ts)
- [src/utils/homeCollections.ts](../../src/utils/homeCollections.ts)
- [src/utils/inventoryData.ts](../../src/utils/inventoryData.ts)
- [src/utils/orderReporting.ts](../../src/utils/orderReporting.ts)
- [src/utils/paymentState.ts](../../src/utils/paymentState.ts)
- [src/utils/productData.ts](../../src/utils/productData.ts)
- [src/utils/productPricing.ts](../../src/utils/productPricing.ts)
- [src/utils/saleCampaigns.ts](../../src/utils/saleCampaigns.ts)
- [src/utils/shoppingState.ts](../../src/utils/shoppingState.ts)
- [src/utils/whatsapp.ts](../../src/utils/whatsapp.ts)
- [src/vite-env.d.ts](../../src/vite-env.d.ts)

### api

- [api/admin/refund-settings.ts](../../api/admin/refund-settings.ts)
- [api/cloudinary/sign.ts](../../api/cloudinary/sign.ts)
- [api/orders/cancellation.ts](../../api/orders/cancellation.ts)
- [api/orders/create.ts](../../api/orders/create.ts)
- [api/orders/fulfil.ts](../../api/orders/fulfil.ts)
- [api/payments/create-order.ts](../../api/payments/create-order.ts)
- [api/payments/reconcile.ts](../../api/payments/reconcile.ts)
- [api/payments/status.ts](../../api/payments/status.ts)
- [api/payments/verify.ts](../../api/payments/verify.ts)
- [api/payments/webhook.ts](../../api/payments/webhook.ts)
- [api/sales.ts](../../api/sales.ts)
- [api/sitemap.ts](../../api/sitemap.ts)

### server

- [server/orders/cancellation.ts](../../server/orders/cancellation.ts)
- [server/orders/fulfil.ts](../../server/orders/fulfil.ts)
- [server/orders/inventory.ts](../../server/orders/inventory.ts)
- [server/orders/refundPolicy.ts](../../server/orders/refundPolicy.ts)
- [server/orders/refundSettings.ts](../../server/orders/refundSettings.ts)
- [server/payments/cartCleanup.ts](../../server/payments/cartCleanup.ts)
- [server/payments/checkout.ts](../../server/payments/checkout.ts)
- [server/payments/environment.ts](../../server/payments/environment.ts)
- [server/payments/errors.ts](../../server/payments/errors.ts)
- [server/payments/http.ts](../../server/payments/http.ts)
- [server/payments/provider.ts](../../server/payments/provider.ts)
- [server/payments/refundEvidence.ts](../../server/payments/refundEvidence.ts)
- [server/payments/service.ts](../../server/payments/service.ts)
- [server/payments/validation.ts](../../server/payments/validation.ts)
- [server/sales/adminHandler.ts](../../server/sales/adminHandler.ts)
- [server/sales/campaigns.ts](../../server/sales/campaigns.ts)

### scripts

- [scripts/admin-driven-catalog.test.mjs](../../scripts/admin-driven-catalog.test.mjs)
- [scripts/cancellation-api.test.mjs](../../scripts/cancellation-api.test.mjs)
- [scripts/cart-cancellation-refund-emulator.test.ts](../../scripts/cart-cancellation-refund-emulator.test.ts)
- [scripts/cart-cancellation-refund.test.ts](../../scripts/cart-cancellation-refund.test.ts)
- [scripts/check-vercel-function-budget.mjs](../../scripts/check-vercel-function-budget.mjs)
- [scripts/cloudinary-sign.test.ts](../../scripts/cloudinary-sign.test.ts)
- [scripts/home-collections-browser.test.mjs](../../scripts/home-collections-browser.test.mjs)
- [scripts/home-collections.test.ts](../../scripts/home-collections.test.ts)
- [scripts/inventory-management.test.mjs](../../scripts/inventory-management.test.mjs)
- [scripts/manual-refund-provider.test.mjs](../../scripts/manual-refund-provider.test.mjs)
- [scripts/order-transaction.test.mjs](../../scripts/order-transaction.test.mjs)
- [scripts/payment-client.test.mjs](../../scripts/payment-client.test.mjs)
- [scripts/payment-emulator-runner.mjs](../../scripts/payment-emulator-runner.mjs)
- [scripts/payment-emulator.test.ts](../../scripts/payment-emulator.test.ts)
- [scripts/payment-environment.test.ts](../../scripts/payment-environment.test.ts)
- [scripts/payment-fixture.ts](../../scripts/payment-fixture.ts)
- [scripts/payment-foundation.test.ts](../../scripts/payment-foundation.test.ts)
- [scripts/payment-presentation.test.mjs](../../scripts/payment-presentation.test.mjs)
- [scripts/payment-rules.test.mjs](../../scripts/payment-rules.test.mjs)
- [scripts/payment-security-audit.test.ts](../../scripts/payment-security-audit.test.ts)
- [scripts/payment-webhook.test.mjs](../../scripts/payment-webhook.test.mjs)
- [scripts/product-gallery-browser.test.mjs](../../scripts/product-gallery-browser.test.mjs)
- [scripts/product-gallery.test.mjs](../../scripts/product-gallery.test.mjs)
- [scripts/product-pricing-browser.test.mjs](../../scripts/product-pricing-browser.test.mjs)
- [scripts/product-pricing-emulator.test.ts](../../scripts/product-pricing-emulator.test.ts)
- [scripts/product-pricing.test.ts](../../scripts/product-pricing.test.ts)
- [scripts/refund-management-api.test.mjs](../../scripts/refund-management-api.test.mjs)
- [scripts/refund-management-client.test.mjs](../../scripts/refund-management-client.test.mjs)
- [scripts/refund-management-ui.test.mjs](../../scripts/refund-management-ui.test.mjs)
- [scripts/refund-management.test.ts](../../scripts/refund-management.test.ts)
- [scripts/sale-campaigns-api.test.mjs](../../scripts/sale-campaigns-api.test.mjs)
- [scripts/sale-campaigns-browser.test.mjs](../../scripts/sale-campaigns-browser.test.mjs)
- [scripts/sale-campaigns-emulator.test.ts](../../scripts/sale-campaigns-emulator.test.ts)
- [scripts/sale-campaigns.test.ts](../../scripts/sale-campaigns.test.ts)
- [scripts/set-admin-claim.mjs](../../scripts/set-admin-claim.mjs)
- [scripts/shopping-emulator.test.mjs](../../scripts/shopping-emulator.test.mjs)
- [scripts/shopping-ux.test.mjs](../../scripts/shopping-ux.test.mjs)
