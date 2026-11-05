# AB Collection by Aadya Technical Architecture and Reference

| Document control | Value |
|---|---|
| Version | 1.1 published source edition |
| Date | 2026-11-04, Asia/Calcutta |
| Source baseline | `main`, `7a8109d87088707539eb3c2ba3bff48bfbe985b9` |
| Audience | Incoming developer, architect and maintainer |
| Status | Source-grounded publication; owner confirmations remain open; not a Production certification |
| Companion | [Developer Setup and Operations](DEVELOPER-OPERATIONS.md) |

## Contents

1. [Purpose and evidence](#1-purpose-and-evidence)
2. [System context and trust boundaries](#2-system-context-and-trust-boundaries)
3. [Repository and frontend architecture](#3-repository-and-frontend-architecture)
4. [Routes and customer features](#4-routes-and-customer-features)
5. [Identity and authorization](#5-identity-and-authorization)
6. [Firestore schema permissions and indexes](#6-firestore-schema-permissions-and-indexes)
7. [Checkout payments inventory and refunds](#7-checkout-payments-inventory-and-refunds)
8. [API reference](#8-api-reference)
9. [Media management](#9-media-management)
10. [Deployment architecture](#10-deployment-architecture)
11. [Environment reference](#11-environment-reference)
12. [Security limitations and extension points](#12-security-limitations-and-extension-points)
13. [Evidence diagrams and verification](#13-evidence-diagrams-and-verification)

## 1. Purpose and evidence

This manual explains the implemented system so a new developer can find the relevant code, preserve financial invariants and assess the impact of changes. It describes the local source baseline above, not an independently inspected hosted deployment. Instructions for running and maintaining it are in the companion guide.

Use these distinctions when maintaining the manual:

| Evidence label | Meaning |
|---|---|
| Source implementation | Behavior traced through the linked code at this commit |
| Isolated verification | Specific automated checks with fixtures or local test infrastructure; see the operations verification record |
| Historical/disabled | Compatibility or documentation retained for older functionality; not a current purchase path |
| `PENDING OWNER VERIFICATION` | Hosted configuration, ownership or operating procedure cannot be established from source |

Deployed SHA, Vercel settings, Firestore deployed rules/indexes, Firebase IAM/providers, merchant capture configuration, webhook delivery, scheduler, Cloudinary account settings, domain/DNS, backups and billing are all `PENDING OWNER VERIFICATION`. No live customer data or credentials are reproduced here.

### 1.1 Current versus historical behavior

New checkout is **Razorpay-only**. [The old order endpoint](../../api/orders/create.ts) returns 410 `COD_DISABLED`; [PaymentMethod](../../src/types/index.ts) retains `cod` for historical records. [Fulfilment](../../server/orders/fulfil.ts) can faithfully canonicalize a uniquely identified historical COD order without relabelling it as a verified provider payment.

[TECHNICAL_OVERVIEW.md](../../TECHNICAL_OVERVIEW.md) contains obsolete COD-only/no-Razorpay statements. [PAYMENT_CART_CLEANUP_PROPOSAL.md](../../PAYMENT_CART_CLEANUP_PROPOSAL.md) is historical; [server cleanup](../../server/payments/service.ts) exists now. Earlier deployment reports are dated observations, not proof of the current hosted state. Existing documents are preserved rather than silently rewritten.

The Phase 1 audit's suggestion that reconciliation might capture an authorized payment is too broad. [PaymentProvider](../../server/payments/provider.ts) exposes reads, order creation and refund creation, **not a capture operation**. [syncPayment/reconcile](../../server/payments/service.ts) observe provider capture evidence. Merchant capture settings are `PENDING OWNER VERIFICATION`. An authorized payment must never be described as captured merely because it was reconciled.

### 1.2 Terminology

An **intent** identifies a customer's business checkout request; an **order** is the canonical store record; a **provider order/payment/refund** is a separate Razorpay entity. A **reservation** is stock already deducted pending capture/expiry. **Fulfilment status**, **payment status**, **cancellation status** and **refund execution state** are separate state machines. An admin **custom claim** is trusted identity evidence; a profile role is not equivalent. **INR** values are display/domain amounts; **paise** are integer provider/financial amounts.

## 2. System context and trust boundaries

Editable diagram: [system architecture](../diagrams/01-system-architecture.mmd).

The React browser talks directly to Firebase Authentication and permitted Firestore documents. This is intentional: many CMS/catalog writes are browser-admin SDK operations governed by Security Rules. Financial operations instead go through trusted Vercel Node handlers using Firebase Admin SDK, which bypasses those rules and must perform its own authorization and business validation.

| Boundary | Input must be treated as | Authority / implementation |
|---|---|---|
| Browser components and local storage | Untrusted selections, callbacks and retained attempt IDs | [StoreContext](../../src/context/StoreContext.tsx), [paymentClient](../../src/services/paymentClient.ts) |
| Firebase identity | Token verified by server; refresh claims for UI access | [auth](../../src/firebase/auth.ts), [HTTP authenticate](../../server/payments/http.ts) |
| Firestore client data | Access allowed only by deployed rules; UI visibility is not confidentiality | [rules](../../firestore.rules), [repositories](../../src/services/) |
| Trusted API | Validate method, body, token, owner/admin and environment before privileged effects | [http](../../server/payments/http.ts), [validation](../../server/payments/validation.ts) |
| Razorpay | Re-fetch and validate entity mapping, amounts, currency and state | [provider](../../server/payments/provider.ts), [service](../../server/payments/service.ts), [refund evidence](../../server/payments/refundEvidence.ts) |
| Webhook | HMAC of exact raw body before JSON interpretation; handle replay/conflicts | [webhook](../../api/payments/webhook.ts) |
| Cloudinary | Signer permits targets; browser uploads directly with returned signature | [signer](../../api/cloudinary/sign.ts), [upload client](../../src/services/mediaUploadService.ts) |
| Scheduler | Bearer secret, no user session; invocation has state effects | [reconcile endpoint](../../api/payments/reconcile.ts) |

Never place Admin private keys, Razorpay secrets, signing secrets or scheduler credentials in browser bundles, public CMS documents or documentation. Client Firebase configuration is browser-visible by design; access protection comes from identity/rules and backend validation, not hiding the web configuration.

## 3. Repository and frontend architecture

### 3.1 Repository map

| Location | Responsibility |
|---|---|
| [src/main.tsx](../../src/main.tsx), [src/App.tsx](../../src/App.tsx) | React mount, view composition, route effects, guarded views and shared UI |
| [src/context/StoreContext.tsx](../../src/context/StoreContext.tsx) | Identity ownership, catalog/CMS/private data hydration, navigation, filters, shopping and API orchestration |
| [src/components](../../src/components/) | home, shop, product, cart, checkout, account, tracking, auth, sales, pages, layout, common, admin |
| [src/services](../../src/services/) | Firestore repositories, payment/cancellation/refund/campaign clients, contact submission and uploads |
| [src/hooks](../../src/hooks/) | Campaign hydration/expiry, body scroll lock and navigation positioning |
| [src/utils](../../src/utils/) | Normalization, selection/stock, pricing/totals, campaign eligibility, evidence/status, reporting and category helpers |
| [src/types](../../src/types/) | Domain types including legacy fields, refunds and UI view types |
| [src/config](../../src/config/) | Brand/public contact constants and SEO policy |
| [api](../../api/) | Twelve physical Vercel entrypoints |
| [server/payments](../../server/payments/) | Trusted totals/validation, provider transport, payment orchestration, cart cleanup, environment and HTTP boundaries |
| [server/orders](../../server/orders/) | Fulfilment, inventory restoration, cancellation and refund policy/settings |
| [server/sales](../../server/sales/) | Campaign transactions, publication index and shared admin handler |
| [scripts](../../scripts/) | Isolated tests, emulator runner, browser fixtures, admin claim tooling and function-count guard |
| [vercel.json](../../vercel.json), [firebase.json](../../firebase.json) | Routing/headers and rules/index configuration |

The declared stack is React 19, TypeScript 5.8 range, Vite 6 and Tailwind 4, with Firebase client/Admin, motion and lucide. [package.json](../../package.json) gives ranges; [package-lock.json](../../package-lock.json) records exact resolution. Dependencies such as Express or a generative-AI SDK do not establish an active Express/AI product feature: follow the reachable import graph.

### 3.2 Rendering and state flow

[App](../../src/App.tsx) renders an `activeView`, not a React Router tree. It calls `navigateFromUrl` and registers `popstate`. [StoreContext](../../src/context/StoreContext.tsx) maps views to paths, uses `pushState` for navigation, resolves collection slugs and exposes the current state/actions. Collection links set the filter and replace the generic shop path with `/collections/{slug}`. A category ref prevents the once-registered history listener from reading only the initial empty categories.

Catalog data comes from [commerceRepository](../../src/services/commerceRepository.ts). [useCampaignCatalog](../../src/hooks/useCampaignCatalog.ts) overlays campaign pricing and expires/reloads offers; it does not overwrite permanent catalog prices. [cmsRepository](../../src/services/cmsRepository.ts) loads public CMS and subscribes to categories/settings. Effective catalog loading/error includes campaign availability. Do not bypass error states by showing sample products as if real.

Private cart/wishlist/profile/orders are associated with the resolved Firebase UID. Session changes clear prior ownership, listeners and pending action context. Confirmed snapshots and generation markers prevent obsolete account state being reused. Wishlist counts resolve against eligible products while retained references preserve temporarily unavailable items. Sources: [StoreContext](../../src/context/StoreContext.tsx), [commerceRepository](../../src/services/commerceRepository.ts), [shoppingState](../../src/utils/shoppingState.ts).

Editable diagram: [frontend data flow](../diagrams/02-frontend-data-flow.mmd).

### 3.3 Shared presentation contracts

[productData](../../src/utils/productData.ts) normalizes legacy fields/options/images and computes variant stock. `productImages()` preserves general media alongside selected-color media and supports color-only fallback. [ProductImage](../../src/components/common/ProductImage.tsx) provides lazy loading and a neutral broken/missing image state. Never substitute another product's image.

[productPricing](../../src/utils/productPricing.ts) resolves price/MRP/discount consistently. [checkoutTotals](../../src/utils/checkoutTotals.ts) supplies display totals, while [trusted checkout](../../server/payments/checkout.ts) independently calculates authoritative totals. [paymentState](../../src/utils/paymentState.ts) derives UI outcomes from trusted records; it is not permission to write financial fields from the browser.

### 3.4 Dormant and limited functionality

[StorefrontHomePage](../../src/components/home/StorefrontHomePage.tsx) includes HeroBanner, ShopByCollection, FeaturedGrid and conditional CustomTailoringBanner. Existing CategoryShowcase, ArtisanStory, CustomerReviews and InstagramLookbook files are not current homepage composition. [mockProducts](../../src/data/mockProducts.ts) is not live inventory. Newsletter submission explicitly states delivery is not configured. The exported anonymous-auth flag does not establish an implemented anonymous login flow. No shipping courier integration or automatic notification delivery should be inferred from type labels or links.

## 4. Routes and customer features

URL generation/parsing: [StoreContext](../../src/context/StoreContext.tsx). Components/guards: [App](../../src/App.tsx). Shared desktop/mobile navigation: [Header](../../src/components/layout/Header.tsx).

| URL | Component/behavior | Access and maintenance notes |
|---|---|---|
| `/` | [StorefrontHomePage](../../src/components/home/StorefrontHomePage.tsx) | Public; CMS/catalog loading and error states |
| `/shop` | [ProductListingPage](../../src/components/shop/ProductListingPage.tsx) | Search, category/fabric/occasion/size/color/stock/handloom/price filters, sort, reveal |
| `/collections/{slug}` | Same listing | Active category name resolved from saved slug; preserve deep links/back/refresh |
| `/sale`, `/sale/{slug}` | [SaleCampaignPage](../../src/components/sales/SaleCampaignPage.tsx) | Only active public campaign data; unavailable/loading/failure states |
| `/product/{id}` | [ProductDetailPage](../../src/components/product/ProductDetailPage.tsx) | Gallery/options/reviews/stock/tailoring; removed product does not show a substitute |
| `/cart` | [CartPage](../../src/components/cart/CartPage.tsx) | Auth/owner hydration, stale catalog and quantity/variant constraints |
| `/wishlist` | [WishlistPage](../../src/components/common/WishlistPage.tsx) | Resolved private wishlist and unavailable-reference notices |
| `/checkout` | [CheckoutPage](../../src/components/checkout/CheckoutPage.tsx) | Guarded; current selections/address, Razorpay-only |
| `/account` | [CustomerAccountPage](../../src/components/account/CustomerAccountPage.tsx) | Guarded profile/addresses/measurements/order history and actions |
| `/orders/{id}` | [OrderTrackingPage](../../src/components/tracking/OrderTrackingPage.tsx) | Private order ownership enforced in data access |
| `/order-confirmation/{id}` | [OrderConfirmationPage](../../src/components/checkout/OrderConfirmationPage.tsx) | Evidence-aware payment recovery; URL alone proves nothing |
| `/login`, `/register`, `/forgot-password` | [AuthPage](../../src/components/auth/AuthPage.tsx) | Identity forms and reset request |
| `/admin` | [AdminPortalPage](../../src/components/admin/AdminPortalPage.tsx) | Trusted custom claim; opening can trigger legacy migration |
| `/about`, `/contact`, `/tailoring` | [AboutArtisansPage](../../src/components/pages/AboutArtisansPage.tsx), [ContactConciergePage](../../src/components/pages/ContactConciergePage.tsx), [TailoringGuidePage](../../src/components/pages/TailoringGuidePage.tsx) | CMS/public content, enquiries and guidance |
| `/shipping`, `/returns`, `/cancellation`, `/privacy`, `/terms`, `/cookies` | [StaticPage](../../src/components/pages/StaticPage.tsx) | Public policies; operational/legal approval is `PENDING OWNER VERIFICATION` |
| `/404`, unknown path | App not-found view | Do not infer page existence from an old menu label |

### 4.1 Homepage, catalog and product details

[HeroBanner](../../src/components/home/HeroBanner.tsx) combines configured banners and homepage campaigns, supports autoplay/interaction pause/swipes, respects reduced motion and routes campaign CTAs. [ShopByCollection](../../src/components/home/ShopByCollection.tsx) uses active populated categories, deterministic relevant images and native scrolling with hidden scrollbar/desktop controls. Names and IDs are not hardcoded. [homeCollections](../../src/utils/homeCollections.ts) reuses already-loaded catalog data.

[FeaturedGrid](../../src/components/home/FeaturedGrid.tsx) provides all/bestseller/new-arrival/bridal/handloom discovery tabs. [ProductListingPage](../../src/components/shop/ProductListingPage.tsx) is the complete shared filter/sort listing. Product actions use saved colors/sizes and custom stitching availability, with no invented variants. The product's current catalog state, not a stale cart snapshot, is used before purchase.

### 4.2 Customer actions and public content

Cart identity includes product/color/size/tailoring choice. Rapid duplicate additions and quantity changes are constrained; buy-now and cart checkout reuse existing attempts where appropriate. Historical order snapshots remain purchased facts when catalog data changes. Profile and address save success waits for persistence. Sources: [StoreContext](../../src/context/StoreContext.tsx), [commerceRepository](../../src/services/commerceRepository.ts), [shoppingState](../../src/utils/shoppingState.ts).

[contactMessageRepository](../../src/services/contactMessageRepository.ts) writes enquiries under rules; a submitted enquiry is not proof of email delivery or staff reply. [SeoManager](../../src/components/common/SeoManager.tsx) and [seo config](../../src/config/seo.ts) manage metadata/structured data. Sitemap and noindex behavior depend on the hosted configuration described in chapter 10.

## 5. Identity and authorization

Editable diagram: [authentication](../diagrams/03-authentication.mmd).

[auth.ts](../../src/firebase/auth.ts) uses Firebase email/password sign-in, account creation, sign-out and password reset. Remembered sessions use local persistence; non-remembered sign-in uses session persistence. Existing-user session construction forces token refresh before reading `admin`. A failed refresh does not grant admin rights; obsolete async results are ignored after account changes.

[App](../../src/App.tsx) gates protected views; this is a UI boundary, not the only security control. [http.authenticate](../../server/payments/http.ts) requires a bearer token shorter than 8192 characters, verifies it with revocation checking and optionally requires `decoded.admin === true`. Customer APIs additionally verify order ownership in services. A user-controlled `role` or ID in request JSON does not confer admin authority.

[set-admin-claim.mjs](../../scripts/set-admin-claim.mjs) grants/revokes the custom claim with privileged credentials outside the repository. It has a fallback project when FIREBASE_ADMIN_PROJECT_ID is absent. Never run it during diagnosis without confirming the explicit target and approved identity change. Refresh the user's token after changing claims.

Client access is governed by [firestore.rules](../../firestore.rules); Admin SDK bypasses these rules. Server-side token, environment and domain checks must therefore remain intact. Enabled identity providers, MFA, authorized domains, account recovery and staff identities are `PENDING OWNER VERIFICATION`.

## 6. Firestore schema permissions and indexes

Editable logical diagram: [database](../diagrams/07-database.mmd). Arrows are logical references, not database-enforced foreign keys. Firestore documents can contain older shapes; normalize at boundaries and preserve historical order amounts. Schema sources: [types](../../src/types/index.ts), [commerceRepository](../../src/services/commerceRepository.ts), [cmsRepository](../../src/services/cmsRepository.ts), [payment service](../../server/payments/service.ts), [campaign service](../../server/sales/campaigns.ts), [rules](../../firestore.rules).

### 6.1 Catalog content and private customer records

| Path | Key stored structure / writer | Client permission |
|---|---|---|
| `products/{id}` | `data: Product`, category, sku, status, inventoryVersion, createdAt/updatedAt; CMS transactions and trusted stock updates | Public read; admin create/update/delete |
| `productSkus/{key}` | SKU uniqueness reservation; saved atomically with product | Admin only |
| `categories/{id}` | `data: StoreCategory` plus name/slug/isActive/sortOrder/timestamps; reader tolerates wrapper or direct shape | Public read; admin writes |
| `coupons/{code}` | `data: Coupon`, code/status and timestamps; server rechecks before checkout | Public read; admin writes |
| `settings/admin` | `data.lowStockThreshold`, `data.checkoutCharges[]`; normalized settings | Public read; admin writes; no secrets |
| `banners/{id}` | `data: Banner`, timestamps; active/display order filters | Public read; admin writes |
| `siteContent/home`, `about/main`, `contact/main` | `data` contains SiteContent/AboutContent/ContactInformation | Public read; admin writes |
| `users/{uid}` | profile, role, createdAt/updatedAt | Owner/admin read; owner creation restricted to customer role; owner update restricted to profile/updatedAt, admin broader updates; no delete |
| `customers/{id}` | Older/admin customer documents read by admin snapshots | Admin read/write |
| `carts/{uid}` | ownerId, items, updatedAt; server may add generation/lastPurchasedOrderId | Owner/admin read; constrained owner create/update; owner/admin delete |
| `wishlists/{uid}` | ownerId, productIds, updatedAt | Owner/admin read; constrained owner create/update; owner/admin delete |
| `reviews/{id}` | userId/productId and review payload/verifiedBuyer | Public read; signed-in own create with verifiedBuyer false; constrained owner edits, admin edits; owner/admin delete |
| `contactMessages/{id}` | Direct name/email/optional phone/message/status/source/timestamps | Validated public create; admin read/update/delete |

Product includes identity/title/category/sku, description/attributes, priceINR/originalPriceINR/discountPercentage, images/colors, availableSizes, optional variantInventory, stockCount and stitching fields. `variantInventory` rows contain stable key/colorName/size/stock. Aggregate stock must match row totals when matrix inventory exists. Campaign price metadata is transient/order-snapshot data and must be stripped before permanent catalog saves. Sources: [productData](../../src/utils/productData.ts), [pricing](../../src/utils/productPricing.ts), [inventoryData](../../src/utils/inventoryData.ts).

StoreCategory fields: id/name/slug/description/image/isActive/sortOrder. Slugs are normalized and duplicate names/URLs rejected. Deletion checks products still using the exact name. A category image field exists, but the category table is not a complete category-image-management workflow. Sources: [categoryData](../../src/utils/categoryData.ts), [CMS repository](../../src/services/cmsRepository.ts), [category editor](../../src/components/admin/AdminPortalPage.tsx).

CheckoutCharge fields: id/name/type (`fixed` or `percentage`)/value/enabled/sortOrder; applied order charge adds amountINR. Coupon fields: code/discountType/discountValue/minCartValueINR/optional maxDiscountINR/isActive/expiryDate/description. Public settings/coupons must not contain confidential information. Sources: [types](../../src/types/index.ts), [checkout](../../server/payments/checkout.ts).

Contact rules allow only named fields, require status `new`, source `contact_form`, server request timestamps, name 2-80 characters, message 10-2000 characters, bounded email/phone and valid email format. These are rule-enforced validation, not proof of spam prevention or email delivery. Source: [rules](../../firestore.rules).

### 6.2 Canonical orders and trusted operational records

| Path | Important stored fields / purpose | Access and writer |
|---|---|---|
| `orders/{id}` | customerId/orderNumber/paymentStatus/orderStatus, `data: Order`, timestamps; canonical wrapper fields must remain consistent | Owner/admin read; browser create/update/delete denied; server services write |
| `users/{uid}/orders/{id}` | Legacy `data: Order`; retained historical snapshot | Owner/admin read; client writes denied; trusted migration where supported |
| `checkoutRequests/{id}` | customerId/fingerprint/orderId/cartSnapshot/cartCleanup/createdAt | Server only; intent idempotency and cart subtraction evidence |
| `paymentAttempts/{id}` | orderId/customerId/receipt/state/startedAt/nextCheckAt/optional razorpayOrderId | Server only; creation recovery and reconciliation queue |
| `paymentEvents/{hash}` | hash/orderId/paymentId/refundObserverStatus/processedAt; or ignored event marker | Server only; webhook replay and observer recovery |
| `inventoryReservations/{id}` | customerId/orderId/state/expiresAt/items, optional generation and consumption/release timestamps | Server only; reservation ledger |
| `inventoryMovements/{id}` | orderId/type/items/timestamps/approval metadata | Server only; reserve/consume/release/restore audit |
| `paymentRateLimits/{hash}` | windowStart/count/expiresAt | Server only; per-user/action minute bucket |
| `cancellationAudits/{id}` | orderId/action/by/at and relevant reason/amount/provider metadata | Server only; cancellation/refund actions |
| `refundSettings/control` | enabled/revision/updatedBy/updatedAt | Server only; audited enablement |
| `refundSettings/control/history/{id}` | enabled/revision/by/at | Server only; recent control history |
| `refundReviews/{uuid}` | adminUid/orderId/paymentId/amountPaise/settingsRevision/approvedAt/idempotencyKey/expiresAt/consumed/createdAt | Server only; fresh execution confirmation |

Order data stores purchased item snapshots, shippingAddress, totals/charges, amountPaise/currency, intent/provider mapping, payment state and verification timestamps, reservation expiry, review flag, fulfilment timeline, cancellation request/audit and refund execution state. Cart cleanup has its own `PENDING`, `DONE`, `SKIPPED` field. Domain dates commonly use ISO strings inside order data; server wrappers and audits may use Firestore timestamps or epoch milliseconds. Do not globally convert every date field to one format. Sources: [Order type](../../src/types/index.ts), [service writes](../../server/payments/service.ts), [cancellation](../../server/orders/cancellation.ts), [refund settings](../../server/orders/refundSettings.ts).

### 6.3 Campaign records

| Path | Fields and role | Client access |
|---|---|---|
| `saleCampaigns/{id}` | Direct campaign fields, revision/assignedCount and update metadata | Admin read or public read only while published/in window; client writes denied |
| `saleCampaigns/{id}/products/{productId}` | productId/optional fixedPriceINR | Same eligible read boundary; client writes denied |
| `saleCampaignSlugs/{slug}` | Slug reservation mapped by service | Admin read; server write |
| `saleProductAssignments/{productId}` | `campaigns` reverse membership map | Server only |
| `saleCampaignControl/published` | ids publication index | Server only |

Statuses are draft/published/paused/ended/archived; scheduled/active are time-derived display states for published campaigns. Modes are collection/percentage/fixed. Membership can come from assigned products or selected categories; fixed price requires explicit product assignments. Lowest valid eligible price wins, then display order and campaign ID; offers do not stack with one another. Checkout coupons are calculated separately by trustedCheckout. Saved catalog prices are not replaced. Publication and assignments update indexes transactionally with revision checks. Source: [campaign service](../../server/sales/campaigns.ts), [campaign rules/helpers](../../src/utils/saleCampaigns.ts).

### 6.4 Rules and indexes

[firestore.rules](../../firestore.rules) uses trusted admin claim and owner UID checks. The recursive orders collection-group rule allows admin reads. Financial/reservation/rate-limit/refund records remain denied even to browser admins. Product/categories/CMS reads are public; an inactive UI filter does not make the backing product document private. Client rules do not constrain Admin SDK, so server validation is mandatory.

[firestore.indexes.json](../../firestore.indexes.json) declares no composite indexes and an ascending `data.id` field override for orders collection and collection-group queries. This is not evidence that every deployed query/index has been verified. [firebase.json](../../firebase.json) points to this file, Firestore rules and [storage.rules](../../storage.rules). Firebase Storage rules protect the specified product/banner/about object paths; they do not protect Cloudinary assets. Deployed parity, TTL policies, backup schedules and retention are `PENDING OWNER VERIFICATION`. An `expiresAt` field alone does not establish a configured TTL deletion policy.

## 7. Checkout payments inventory and refunds

### 7.1 Checkout identity and pricing

Editable sequence: [payment](../diagrams/04-payment.mmd). Validation: [validation.ts](../../server/payments/validation.ts); orchestration: [PaymentService](../../server/payments/service.ts).

The client canonicalizes the business request and retains an intent in local storage, using browser locks where available to coordinate creation. Existing matching outstanding orders may be reused. Local storage is not financial authority. Server order ID is `pay-` plus the first 48 hex characters of SHA256(JSON([uid,intentId])). A fingerprint covers the normalized business request excluding intentId. Reusing an intent with different request content returns `INTENT_CONFLICT`.

`trustedCheckout` re-reads products, campaign membership/publication, `settings/admin` and an optional active coupon inside the transaction. It validates product availability, option selections, quantity and exact inventory shape. Prices come from catalog/campaign data, never submitted totals. Coupon eligibility/expiry and charge configuration are checked independently. Fixed/percentage charge amounts and coupon discounts preserve existing whole-INR rounding while integer paise accumulate totals. Percentage charges apply to merchandise subtotal after coupon discount, not tailoring or other charges. Payable amount is at least 100 paise and at most 100,000,000 paise. Source: [checkout](../../server/payments/checkout.ts).

### 7.2 Reservation and provider order

The initial transaction writes canonical order, request fingerprint/cart snapshot, payment attempt, stock deduction, a 15-minute RESERVED ledger and RESERVE movement. Stock is already deducted; capture must not deduct it again. Provider order creation follows outside the transaction. The server validates receipt, checkoutId note, currency, amount and provider ID before attaching it. Provider receipt is not assumed to provide idempotency.

A timeout during provider order creation records UNKNOWN; after the creation guard window, the same intent can search a bounded provider creation window for its receipt. Ambiguous/multiple mappings require review. Expired intent renewal first reconciles and then checks the current checkout against purchased items/amount; changed prices raise `RETRY_PRICE_CHANGED`. Sources: [create/renew/attach](../../server/payments/service.ts), [provider.findOrders](../../server/payments/provider.ts).

Provider createOrder currently attaches a saved `checkout_config_id` in server source. Treat it as merchant-specific configuration, not a generic portable setting or an environment variable. Whether that saved configuration is available in the recipient's merchant mode is `PENDING OWNER VERIFICATION`; do not copy an assumed alternative ID into documentation.

### 7.3 Capture evidence and UI outcomes

Checkout success invokes server verify; verify checks owner/provider-order signature then fetches current payment/refund evidence. `apply` checks mapping, INR and exact amount. Captured flag plus captured/refunded provider status establishes capture; authorized alone becomes AUTHORIZED. The source does not call a capture API. Source: [service](../../server/payments/service.ts), [provider interface](../../server/payments/provider.ts).

| State | Meaning / permitted interpretation |
|---|---|
| CREATED | Local server intent exists; provider mapping may still be uncertain |
| PAYMENT_PENDING | Provider order attached; capture not established |
| AUTHORIZED | Provider authorization observed; not capture and not fulfilment authority |
| FAILED | Failed evidence observed without overwriting stronger financial evidence |
| EXPIRED | Eligible unpaid reservation released after expiry; late capture still requires observation |
| PAID | Captured evidence persisted; review flag must also permit fulfilment |
| REFUND_PENDING | Captured payment has pending refund evidence |
| PARTIALLY_REFUNDED / REFUNDED | Processed refund amount reduces captured balance |

The UI's [confirmedPayment](../../src/utils/paymentState.ts) requires provider/method, valid IDs, INR/integer amount and verification timestamps. `paymentSucceeded` additionally requires PAID and `paymentReviewRequired === false`. Do not infer paid state from dismissal, a callback, confirmation URL, existing order, ID or HTTP 200. Late capture after inventory release/restoration/cancellation is recorded with review required. Historical COD remains its own identity/evidence path.

Payment application preserves an already-true review flag and prevents refunded totals moving backwards. Provider refund lists are bounded/validated, and the application takes the greater trusted processed total where appropriate rather than trusting one stale observation. These safeguards do not make arbitrary hand-edited records valid. Source: [apply and syncPayment](../../server/payments/service.ts), [refundEvidence](../../server/payments/refundEvidence.ts).

Editable state diagram: [payment and reservation states](../diagrams/05-payment-reservation-states.mmd). Payment and stock states are related but not interchangeable.

### 7.4 Webhook and reconciliation

[webhook](../../api/payments/webhook.ts) disables body parsing, reads exact raw bytes, validates HMAC before JSON parsing, and uses event ID or body digest for replay identity. Hash conflicts return 409. Events supported: payment.authorized, payment.captured, payment.failed, order.paid, refund.created, refund.processed, refund.failed. Provider entities are fetched rather than trusting embedded webhook amounts. Non-app/unrecognized events may be durably ignored.

Financial sync marks a refund observer PENDING; repeated signed delivery can recover it until DONE. Missing callback verification therefore need not lose captured evidence. [rawBody](../../server/payments/http.ts) bounds webhook bytes to 262,144 and applies a 15-second stream timeout; parsed/reconstructed JSON is not equivalent evidence.

[reconcile endpoint](../../api/payments/reconcile.ts) is a bearer-secret GET with a declared 300-second maxDuration. It queries at most five due paymentAttempts sorted by nextCheckAt, reconciles provider mappings/payments, releases eligible expired reservations and recovers cart/refund observation. Typical next check is one minute; settled cases can move to a daily check under the source's conditions. Failures return 503 with processed/failed counts and reschedule. It never initiates/retries refunds automatically, nor does it capture authorized payments. Capacity, invocation timing and maxDuration entitlement are `PENDING OWNER VERIFICATION`.

[vercel.json](../../vercel.json) contains no cron declaration. A once-per-minute scheduler is requested by source comments but is not proven installed. A queue can accumulate more work than five records per invocation. Monitor backlog and timing separately from individual HTTP success. Editable sequence: [webhook and recovery](../diagrams/06-webhook-reconciliation.mmd).

### 7.5 Cart cleanup and fulfilment

After eligible durable capture, `recoverCart` subtracts only purchased snapshot lines from the current owner cart and advances checkoutGeneration. It is a separate retryable transaction. Missing/mismatched cart evidence or review/cancellation can yield SKIPPED; cleanup failure leaves pending without undoing payment. Sources: [recoverCart](../../server/payments/service.ts), [cartCleanup](../../server/payments/cartCleanup.ts).

[fulfilOrder](../../server/orders/fulfil.ts) accepts supported stages/tracking, rejects direct cancellation and cancellation holds, and permits Razorpay fulfilment only with PAID and an explicit false review flag. It allows faithful legacy COD handling. Do not describe the stage list as a strictly forward-only numeric workflow: the code applies specific cancellable-stage constraints rather than a universal next-stage rule. Cancellation request/approval blocks normal fulfilment.

### 7.6 Cancellation and refund controls

Editable sequence: [refund](../diagrams/08-refund.mmd). Sources: [cancellation policy](../../src/utils/cancellationPolicy.ts), [service](../../server/orders/cancellation.ts), [settings](../../server/orders/refundSettings.ts).

Customer requests are limited to Order Placed/Confirmed with a timeline that has never advanced beyond those statuses, no completed cancellation and the required payment identity. Reasons are Ordered by mistake, Wrong product or options, Delivery timing, Other. Repeat request preserves the durable request rather than replacing its reason. Legacy COD can be canonicalized through the owned request path where supported.

Admin quote inspects current provider evidence and remaining refundable balance. Approve/reject revalidates transaction state; a capture arriving between quote and decision must not be approved as unpaid. Approval cancels and restores/releases eligible inventory, records an audit and prepares refund state; **approval does not send money**. Depending on capture evidence, refund starts AWAITING_ENABLEMENT or NOT_REQUIRED. Unsupported restoration/mapping requires manual review.

Effective execution requires all of:

1. Code gate [LIVE_REFUND_EXECUTION_ENABLED](../../server/orders/refundPolicy.ts), true in this baseline.
2. Valid enabled `refundSettings/control`; missing/OFF settings fail closed. Control carries revision and history.
3. Approved cancellation and consistent payment/refund amount evidence.
4. A fresh review bound to admin/order/payment/amount/settings revision/approval/idempotency key.
5. Explicit confirmation before review expiry; review lifetime is five minutes.

Approval timestamps are validated; approvals over 24 hours old or invalid go to MANUAL_REVIEW rather than having dates reset. Amounts below the provider minimum of 100 paise are not rounded into new financial requests. Confirmation consumes the review transactionally and writes authorization/audit. The execution service and provider transport recheck effective settings before sending. A stable idempotency key, immutable amount and provider receipt mapping support recovery after uncertain transport.

| Refund execution state | Meaning |
|---|---|
| NOT_REQUIRED | No captured refundable balance requiring execution in this decision |
| AWAITING_ENABLEMENT / APPROVED | Eligible prepared decision; not proof that funds were sent |
| INITIATING | Attempt claimed; transport may be in progress |
| UNKNOWN | Outcome uncertain; inspect provider evidence, do not blindly resend |
| PENDING | Provider refund exists but not processed |
| PROCESSED | Matching processed provider evidence |
| FAILED | Provider failure; requires review, not automatic new funds |
| MANUAL_REVIEW | Mapping/timestamp/amount/external refund ambiguity or invalid recovery conditions |

`retryRefund` is retained as an API action but requires fresh confirmation and deliberately cannot send using old authorization. `recoverRefund`/scheduler only observe. Fresh review synchronizes provider refunds first; existing matching receipt/ID prevents new execution. Multiple mappings, external pending refunds or inconsistent balances require review. Source: [cancellation service](../../server/orders/cancellation.ts), [refundEvidence](../../server/payments/refundEvidence.ts), [manual-provider tests](../../scripts/manual-refund-provider.test.mjs).

## 8. API reference

### 8.1 Shared contract

Financial/admin JSON APIs generally call [prepare/authenticate](../../server/payments/http.ts) and [jsonBody/only/identifier](../../server/payments/validation.ts). POST is the default; JSON content type is required and encoded body is at most 32,768 bytes. Unknown keys are rejected. Identifiers use alphanumeric/underscore/hyphen and at most 100 characters. Rate buckets are per UID/action/minute: create allows 10, other rate-limited actions 30. Public sales/sitemap and webhook do not inherit every private rate check simply by existing in api/.

Shared JSON failure body is `{ "code": "ERROR_CODE", "error": "ERROR_CODE" }`; unknown errors become PAYMENT_SERVICE_ERROR/503 with safe code logging. Cloudinary and sitemap use their own response conventions. Most successful handlers return 200 rather than 201. Method guards usually return 405, but the disabled COD endpoint returns 410 regardless of method and sales initializes its database before some method processing. Do not generate requests against Production just to observe these responses.

| Code family | Typical status | Handling |
|---|---:|---|
| INVALID_REQUEST / UNEXPECTED_FIELD / INVALID_ID / INVALID_ADDRESS | 400 | Correct request contract; do not retry unchanged malformed payload |
| CONTENT_TYPE_REQUIRED / REQUEST_TOO_LARGE | 415 / 413 | Send bounded JSON or exact bounded webhook bytes as appropriate |
| AUTH_REQUIRED / AUTH_INVALID / ADMIN_REQUIRED | 401 / 403 | Reauthenticate/verify claim and target; do not weaken checks |
| ORDER_NOT_FOUND | 404 | Includes inaccessible ownership cases; do not disclose another customer |
| INTENT_CONFLICT / RETRY_PRICE_CHANGED / evidence/settings/review conflicts | 409 | Inspect current state; do not silently create another intent/refund |
| RATE_LIMITED | 429 | Wait for next minute bucket; reduce duplicate calls |
| configuration/provider errors | 503 | Repair isolated configuration or await provider recovery; uncertain transport is not failure proof |

Exact thrown codes and per-operation guards remain in the linked handlers/services; do not treat every code family as possible on every endpoint.

### 8.2 Endpoint contracts

| Route | Method and auth | Request | Success / effects | Evidence |
|---|---|---|---|---|
| `/api/payments/create-order` | POST customer | CheckoutRequest below | `{order,checkout}`; reserve/create/recover intent/provider order; checkout null if already settled | [handler](../../api/payments/create-order.ts), [service](../../server/payments/service.ts) |
| `/api/payments/verify` | POST owner + signature | orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature | `{order}` after signature/provider-evidence sync | [handler](../../api/payments/verify.ts) |
| `/api/payments/status` | POST owner | orderId | `{order}` after reconciliation/refund sync; writes may occur | [handler](../../api/payments/status.ts) |
| `/api/payments/webhook` | POST HMAC, raw body | Provider JSON event, x-razorpay-signature; optional x-razorpay-event-id | `{received:true}`; event/financial/observer writes; ignored events can also succeed | [handler](../../api/payments/webhook.ts) |
| `/api/payments/reconcile` | GET bearer CRON_SECRET | No JSON body contract | `{processed,failed}`; 503 if per-record failures; queue/payment/stock/cart writes, refund observation only | [handler](../../api/payments/reconcile.ts) |
| `/api/orders/create` | Any / disabled | None used | 410 `{code:"COD_DISABLED",error:...}` | [handler](../../api/orders/create.ts) |
| `/api/orders/fulfil` | POST admin | orderId, status, optional trackingNumber | `{order}`; stage/timeline update and supported legacy copy | [handler](../../api/orders/fulfil.ts), [service](../../server/orders/fulfil.ts) |
| `/api/orders/cancellation` | POST owner for request, admin otherwise | Action-specific table below | `{order,executionEnabled}` or `{quote,executionEnabled}` or `{review}` or `{order}` | [handler](../../api/orders/cancellation.ts) |
| `/api/admin/refund-settings` | POST admin | status or set action below | `{settings,history}`; set mutates control/history | [handler](../../api/admin/refund-settings.ts) |
| `/api/cloudinary/sign` | POST admin | folder, recordId | cloudName/apiKey/timestamp/folder/publicId/signature; signing plus rate-bucket writes, not media upload | [handler](../../api/cloudinary/sign.ts) |
| `/api/sales` | GET public | optional slug query | `{campaigns,now}` or `{campaign:null-or-public-projection,now}` | [handler](../../api/sales.ts) |
| `/api/sales` | POST public | productIds array, 1-100 | `{prices,now}`; eligible product price map from trusted reads/transaction | [handler](../../api/sales.ts) |
| `/api/admin/sale-campaigns` | POST admin, rewritten | Action-specific table below | Page or `{campaign}`; revision/index mutations where applicable | [shared handler](../../server/sales/adminHandler.ts), [rewrite](../../vercel.json) |
| `/api/sitemap`, `/sitemap.xml` | GET public | No body | XML; product/category REST reads, fallback and shared cache | [handler](../../api/sitemap.ts) |

There are 12 physical entrypoints; the admin campaign URL is a rewrite to `/api/sales?__campaignAdmin=1`. Directly supplying the dispatch marker never bypasses admin verification. Shared modules must remain outside api/ to avoid extra functions.

### 8.3 CheckoutRequest and responses

Contract: [parseCheckout](../../server/payments/validation.ts), [client request builder](../../src/services/paymentClient.ts).

| Field | Validation / meaning |
|---|---|
| intentId | 16-80 alphanumeric/underscore/hyphen characters; stable for the same attempt |
| items | 1-30 rows; quantity integer 1-25 per row; normalized sort for fingerprint |
| item.productId / selectedColor / selectedSize | Valid ID; optional text up to 80/40 characters; actual saved options checked server-side |
| item.isCustomTailored / giftPackaging | Optional booleans default false |
| item.customMeasurements | Required when tailored; forbidden when not. Numeric fields checked 0-150; lehengaLength optional; named options and notes bounded |
| item.giftNote | Optional text up to 500 characters |
| shippingAddress | fullName, phone, email, addressLine1, optional addressLine2, city, state, pincode, country; id/isDefault accepted but not persisted as delivery authority |
| address validation | Email format, 10-15 phone digits and bounded text, six-digit nonzero-leading pincode, country India |
| couponCode | Optional/null; normalized uppercase, up to 40 characters and restricted character set |

No client price, total, payment state or inventory mutation is accepted. The following is synthetic contract illustration, not a runnable Production transaction:

```json
{
  "intentId": "example_intent_0001",
  "items": [{"productId":"example_product","selectedColor":"","selectedSize":"","quantity":1,"isCustomTailored":false,"giftPackaging":false}],
  "shippingAddress": {"fullName":"Example Recipient","phone":"0000000000","email":"developer@example.invalid","addressLine1":"Example address","city":"Example city","state":"Example state","pincode":"500001","country":"India"},
  "couponCode": null
}
```

`order` is the canonical Order payload described in chapter 6. A non-null checkout contains keyId/orderId/amount/currency for provider Checkout, not a secret or paid receipt. Provider-prefixed IDs and signatures must come from the actual isolated test provider in executable tests, not copied documentation. Verification body contains orderId plus the three Razorpay callback fields; status body is simply `{ "orderId": "example_order" }`.

### 8.4 Cancellation and refund action contracts

All are POST JSON. `reason` is optional text up to 300 at the API boundary; request reason must also equal an allowed enum value. Unknown keys are rejected. `executionEnabled` returned by some legacy responses reflects the code gate, **not necessarily effective persisted admin enablement**. Use the settings response for the effective state.

| action | Fields beyond action | Role / success |
|---|---|---|
| request | orderId, reason | Owner; `{order,executionEnabled}` |
| quote | orderId, optional reason | Admin; pending eligible request; `{quote:{captured,amountPaise,paymentId?},executionEnabled}` |
| approve / reject | orderId, optional reason | Admin; `{order,executionEnabled}`; approval does not send funds |
| retryRefund | orderId, optional reason | Admin; legacy route audits then rejects without fresh confirmation |
| reviewRefund | orderId, optional reason | Admin; `{review}` with canExecute/settings/state/reason and optional reviewId/expiresAt |
| executeRefund | orderId, reviewId, confirmed true | Same bound admin; `{order}` after guarded execution/recovery |

Refund settings action `status` accepts only action. Action `set` accepts action/enabled boolean/revision nonnegative safe integer/confirmed boolean; enabling requires true confirmation and code permission. `settings` includes codeEnabled/adminEnabled/effectiveEnabled/revision/updatedAt/updatedBy; `history` contains the latest 20 persisted changes. Source: [refundSettings service](../../server/orders/refundSettings.ts), [refund client](../../src/services/refundManagementClient.ts).

### 8.5 Campaign action contracts

Source: [adminHandler](../../server/sales/adminHandler.ts), [CampaignService](../../server/sales/campaigns.ts), [SaleCampaign](../../src/utils/saleCampaigns.ts).

| action | Required/accepted fields | Result |
|---|---|---|
| list | action, optional cursor | campaigns page (20), cursor/null, now |
| assignments | action, id, optional cursor | assignments page (100), cursor/null |
| save | action, id, revision, campaign | `{campaign}`; create/update allowed mutable fields with draft/revision handling |
| assign | action, id, revision, changes | `{campaign}`; product changes include productId, optional fixedPriceINR/remove; bounded validation in service |
| transition | action, id, revision, status | `{campaign}`; published/paused/ended/archived with validation and publication-index transaction |

Campaign mutable fields are name/slug/description/desktopImage/mobileImage/ctaText/startsAt/endsAt/mode/percentage/categoryNames/displayOrder/homepage/featured. Server owns status/revision/assignedCount/update metadata. Dates are epoch milliseconds; admin helpers use Asia/Kolkata conversion. HTTPS banner URLs must not include credentials. Fixed pricing requires individual membership, not category selection. Public projection omits admin audit identities; unavailable/unpublished slug returns campaign null rather than leaked draft data.

### 8.6 Cloudinary and sitemap response differences

Cloudinary uses `{error:...}` for several failures and `{error:code}` for known shared PaymentError cases; it does not promise the common code/error pair. Signatures are temporary upload authorization, so never retain a real response in a manual or diagnostic log. GET to the signer returns 405 without authorizing an upload. Source: [signer](../../api/cloudinary/sign.ts).

Sitemap returns XML on GET and method rejection text otherwise. It reads public Firestore product/category paths over REST and can publish fallback static paths when dynamic loads fail. Cache headers permit shared caching; therefore valid XML does not prove a healthy complete catalog. Source: [sitemap](../../api/sitemap.ts).

## 9. Media management

Editable diagram: [media upload](../diagrams/09-media-upload.mmd). Sources: [MediaUploader](../../src/components/admin/MediaUploader.tsx), [upload service](../../src/services/mediaUploadService.ts), [signer](../../api/cloudinary/sign.ts), [CMS repository](../../src/services/cmsRepository.ts).

The browser validates JPEG/PNG/WebP and maximum 8 MB, obtains an ID token and requests signing for products/banners/about plus a valid record ID. The signer verifies revoked token/admin, validates target, applies a Firestore rate limit, and returns signed Cloudinary parameters using server-only secret material. The browser uploads directly with progress and accepts successful secure URL/public ID/metadata. Saving a product/banner/about record persists media references separately. A successful upload is not proof that the catalog record saved, and removing a reference is not proof of Cloudinary deletion.

The signature targets a timestamped public ID under an allowlisted folder. The server does not proxy/inspect the uploaded file bytes; the client type/size check is not a server content-scanning guarantee. Cloudinary account restrictions/content policy/quotas/orphan cleanup/backup policy are `PENDING OWNER VERIFICATION`.

Homepage thumbnail helper requests small Cloudinary transformations for supported plain URLs and leaves signed/already-transformed or unrelated URLs intact. ProductImage handles missing/broken media neutrally. Storage SDK/rules are retained but are separate from this active Cloudinary path. Sources: [homeCollections](../../src/utils/homeCollections.ts), [ProductImage](../../src/components/common/ProductImage.tsx), [storage.rules](../../storage.rules).

## 10. Deployment architecture

Editable diagram: [deployment](../diagrams/10-deployment.mmd); environment map: [environments](../diagrams/11-environments.mmd).

[Vite config](../../vite.config.ts) merges loadEnv values with process.env taking precedence, validates Firebase isolation and defines browser VITE_FIREBASE_ENV_VALIDATED. An unconfigured local build disables Firebase rather than silently using Production. Build needs public Firebase configuration when enabled, not payment/Admin secrets; privileged runtime handlers validate their own complete configuration.

[vercel.json](../../vercel.json) orders admin-sales rewrite, sitemap rewrite and SPA catch-all. Routes such as admin/account/checkout/cart/wishlist/auth/order pages have noindex/nofollow headers. [function guard](../../scripts/check-vercel-function-budget.mjs) enforces this repository's 12-entrypoint budget. Current hosting plan/limits are `PENDING OWNER VERIFICATION`, not inferred from a historical screenshot.

Vite dev/static preview does not execute Vercel functions. A full integration environment needs an API-capable host and isolated test Firebase/provider configuration. Server imports use explicit .js paths in TypeScript to match emitted ESM. [Cloudinary setup](../../CLOUDINARY_SETUP.md) documents historical require(ESM) failures and NODE_OPTIONS workaround; verify against the actual supported runtime before applying it as current operational policy.

The repository contains no scheduler declaration in Vercel config. Domain mapping, TLS, redirect policy, branch protections, deploy approvals, environment scopes, rollback permissions, log retention, service region and backup/restore infrastructure are `PENDING OWNER VERIFICATION`. Document the real hosted settings after owner review; do not fabricate them from file names.

## 11. Environment reference

No values are supplied. Requiredness depends on mode and action, not just whether a name appears in `.env.example`. Sources: [example names](../../.env.example), [validator](../../server/payments/environment.ts), [Firebase config](../../src/firebase/config.ts), [signer](../../api/cloudinary/sign.ts), [Vite config](../../vite.config.ts), [claim script](../../scripts/set-admin-claim.mjs).

| Name | Scope / sensitivity | Requirement and purpose |
|---|---|---|
| VITE_FIREBASE_API_KEY | Browser-visible configuration | Enabled Firebase; exact equality with selected pinned web key |
| VITE_FIREBASE_PROJECT_ID | Browser-visible | Enabled Firebase; selected Production/test project |
| VITE_FIREBASE_AUTH_DOMAIN | Browser-visible | Valid matching environment auth domain; default project domain required for test |
| VITE_FIREBASE_STORAGE_BUCKET | Browser-visible | Valid permitted bucket; default test bucket required outside Production |
| VITE_FIREBASE_MESSAGING_SENDER_ID | Browser-visible | Enabled Firebase; paired with app ID |
| VITE_FIREBASE_APP_ID | Browser-visible | Enabled Firebase; validator checks sender/app prefix relationship |
| VITE_FIREBASE_ENABLED | Browser feature flag | `false` disables; enabled integration must satisfy validator |
| VITE_FIREBASE_ENABLE_ANONYMOUS_AUTH | Browser flag | Optional exported flag; not evidence of active anonymous sign-in |
| VITE_FIREBASE_ENV_VALIDATED | Build-derived | Set by Vite define; not a secret or an operator bypass |
| FIREBASE_PRODUCTION_PROJECT_ID | Server/build isolation pin | Required by enabled environment validation; Production target identity |
| FIREBASE_TEST_PROJECT_ID | Server/build isolation pin | Required in non-Production enabled setup, distinct from Production |
| FIREBASE_PRODUCTION_WEB_API_KEY | Server/build comparison configuration | Required isolation pin; do not treat as Admin secret, but do not publish actual values in handover |
| FIREBASE_TEST_WEB_API_KEY | Server/build comparison configuration | Non-Production pin distinct from Production web key |
| FIREBASE_ADMIN_PROJECT_ID | Privileged runtime/tool target | Server must match selected project; claim tool target must be explicit |
| FIREBASE_ADMIN_CLIENT_EMAIL | Privileged service identity | Required for normal Admin runtime; test identity restricted to test project |
| FIREBASE_ADMIN_PRIVATE_KEY | Secret, server only | Required Admin credential; escaped newlines normalized; never expose |
| RAZORPAY_KEY_ID | Server-selected public Checkout identifier | Required payment runtime; mode prefix validated; returned to Checkout |
| RAZORPAY_KEY_SECRET | Secret, server only | Required provider transport and signature verification |
| RAZORPAY_WEBHOOK_SECRET | Secret, server only | Required by payment environment validation/webhook HMAC |
| PAYMENTS_LIVE_ENABLED | Server feature flag | Must explicitly enable operations in Production mode; not needed for test-mode permission |
| CRON_SECRET | Secret, server only | Required scheduler endpoint bearer authentication |
| CLOUDINARY_CLOUD_NAME | Media service identifier | Required signer; returned upload parameters |
| CLOUDINARY_API_KEY | Media service identifier | Required signer; public upload parameter, not API secret |
| CLOUDINARY_API_SECRET | Secret, server only | Required signing; never return to browser |
| NODE_OPTIONS | Server/tool runtime | Historical require(ESM) workaround; current need `PENDING OWNER VERIFICATION` |
| VERCEL / VERCEL_ENV | Platform context | Platform-supplied deployment detection; production selects live, preview/development test; unknown scopes fail closed |
| GOOGLE_APPLICATION_CREDENTIALS | Privileged local tool path | Claim script expects credential JSON outside repository; not shipped to browser |
| DISABLE_HMR | Local dev | Optional Vite HMR/watcher switch |
| FIRESTORE_EMULATOR_HOST | Test-only | Used by isolated emulator tests; refused by normal server environment validation |
| FIREBASE_AUTH_EMULATOR_HOST / FIREBASE_STORAGE_EMULATOR_HOST | Test-only | Refused in normal server validation; do not inject into hosted runtime |
| GALLERY_BROWSER_EXECUTABLE | Test tool | Optional installed browser executable override |
| DEV | Vite built-in | Development branch flag; not an environment value to provision |

Production web/domain/bucket combinations may allow authorized custom resources under validator constraints; non-Production is intentionally stricter. A matching ID/string does not establish actual IAM/key validity. `.env.local` and inherited process variables can differ; diagnose with presence/scope/equality flags, never print all environment values. [firebaseBuildDiagnostics](../../server/payments/environment.ts) is value-free. Normal server validation rejects emulator host injection.

## 12. Security limitations and extension points

### 12.1 Controls to preserve

- Trusted totals, exact stock and options; atomic SKU/inventory versions.
- Revoked token verification, owner/admin checks and no client financial writes.
- Project/API-key isolation before browser/server initialization.
- Checkout fingerprint/idempotency, provider mapping and replay-safe event processing.
- Separation of payment evidence, fulfilment, cancellation and refund execution.
- Fresh revision-bound refund review; settings gate and provider transport recheck.
- Exact webhook bytes, HMAC, bounded payloads and rate buckets.
- Safe fixed-code diagnostics rather than raw credential-bearing SDK messages.

Sources: [HTTP](../../server/payments/http.ts), [validation](../../server/payments/validation.ts), [checkout](../../server/payments/checkout.ts), [service](../../server/payments/service.ts), [refund controls](../../server/orders/cancellation.ts), [signer](../../api/cloudinary/sign.ts), [rules](../../firestore.rules).

### 12.2 Limits and operational risks

Security Rules permit public reads of catalog/CMS/coupons; hidden UI data is not necessarily private. Admin browser permissions are broad for catalog/CMS; client validation alone is not adversarial input hardening. Rate limits shown here do not imply a global WAF or spam-control system. No complete security certification, CSP policy, dependency vulnerability guarantee or privacy/legal approval is claimed.

Inventory holds, unknown provider creation, late capture, missing scheduler delivery, cart-cleanup backlog, refund ambiguity and manual changes require operating procedures. Rollback of frontend code cannot roll back a financial transaction or database schema. Opening admin can invoke legacy order migration. No mail/newsletter or courier tracking API should be promised from existing UI labels. Sources: [admin reload](../../src/components/admin/AdminPortalPage.tsx), [CMS migration](../../src/services/cmsRepository.ts), [homepage](../../src/components/home/StorefrontHomePage.tsx), [types](../../src/types/index.ts).

### 12.3 Safe extension checklist

For a new route, extend view types, both URL directions, App mapping, SEO and deep-link/back tests. For catalog fields, update normalization, storage projection, UI editor/display, trusted checkout if financially relevant and legacy fixtures. For payments/refunds, preserve evidence and idempotency; never introduce a browser-authoritative shortcut. For a new API, assess function budget/rewrite/auth/rules boundaries. For campaigns, update public projection, indexes and checkout eligibility together. See [operations maintenance workflows](DEVELOPER-OPERATIONS.md#6-maintenance-workflows).

## 13. Evidence diagrams and verification

### 13.1 Diagram index

| Diagram | Purpose |
|---|---|
| [01 system architecture](../diagrams/01-system-architecture.mmd) | Clients, services and authority boundaries |
| [02 frontend data flow](../diagrams/02-frontend-data-flow.mmd) | StoreProvider/repositories/hooks and views |
| [03 authentication](../diagrams/03-authentication.mmd) | Refreshed claims, guards and server verification |
| [04 payment](../diagrams/04-payment.mmd) | Intent, stock reservation, provider order and evidence |
| [05 payment and stock states](../diagrams/05-payment-reservation-states.mmd) | Related but separate state machines |
| [06 webhook reconciliation](../diagrams/06-webhook-reconciliation.mmd) | HMAC replay/observer recovery and scheduled observation |
| [07 database](../diagrams/07-database.mmd) | Logical document families and references |
| [08 refund](../diagrams/08-refund.mmd) | Approval separate from fresh confirmed execution |
| [09 media upload](../diagrams/09-media-upload.mmd) | Sign, direct upload, save reference |
| [10 deployment](../diagrams/10-deployment.mmd) | Build/routing/function budget and independent configuration |
| [11 environments](../diagrams/11-environments.mmd) | Offline/test/Production configuration boundaries |
| [12 troubleshooting](../diagrams/12-troubleshooting.mmd) | Safe evidence-first diagnosis |

These are editable Mermaid sources with source comments. The Phase 4 publication renders all twelve sources to SVG and high-resolution PNG and embeds them in the published technical PDF. Editable sources remain available; see the release QA report for rendering and page inspection results.

### 13.2 Source and test map

| Claim family | Primary implementation | Existing isolated tests |
|---|---|---|
| Financial validation/intent/reservation | [service](../../server/payments/service.ts), [checkout](../../server/payments/checkout.ts) | [payment-foundation](../../scripts/payment-foundation.test.ts), [payment-security](../../scripts/payment-security-audit.test.ts) |
| Environment isolation | [environment](../../server/payments/environment.ts), [Vite](../../vite.config.ts) | [payment-environment](../../scripts/payment-environment.test.ts) |
| Webhook bytes/replay | [webhook](../../api/payments/webhook.ts), [http](../../server/payments/http.ts) | [payment-webhook](../../scripts/payment-webhook.test.mjs) |
| Refund gates/provider recovery | [cancellation](../../server/orders/cancellation.ts), [settings](../../server/orders/refundSettings.ts) | [refund-management](../../scripts/refund-management.test.ts), [manual provider](../../scripts/manual-refund-provider.test.mjs) |
| UI outcomes/client identity | [paymentClient](../../src/services/paymentClient.ts), [paymentState](../../src/utils/paymentState.ts) | [payment-client](../../scripts/payment-client.test.mjs), [presentation](../../scripts/payment-presentation.test.mjs) |
| Catalog/inventory/shopping | [productData](../../src/utils/productData.ts), [CMS](../../src/services/cmsRepository.ts), [StoreContext](../../src/context/StoreContext.tsx) | [catalog](../../scripts/admin-driven-catalog.test.mjs), [shopping](../../scripts/shopping-ux.test.mjs), [inventory](../../scripts/inventory-management.test.mjs) |
| Campaign/public projection | [sales](../../api/sales.ts), [campaigns](../../server/sales/campaigns.ts) | [domain](../../scripts/sale-campaigns.test.ts), [API](../../scripts/sale-campaigns-api.test.mjs) |
| Collection/pricing helpers | [homeCollections](../../src/utils/homeCollections.ts), [pricing](../../src/utils/productPricing.ts) | [collections](../../scripts/home-collections.test.ts), [pricing](../../scripts/product-pricing.test.ts) |

See the [operations verification record](DEVELOPER-OPERATIONS.md#11-authoring-verification-record) for actual executions and limits. A test name or historical report alone is not a fresh result. The detailed [Phase 1 source inventory](../planning/PHASE-1-EVIDENCE-AUDIT.md) supplies a complete file index; this manual adds contracts and workflows rather than treating all files as active features.

### 13.3 Open review items

All of the following are `PENDING OWNER VERIFICATION`: hosted SHA and runtime; service ownership/IAM; environment scopes; merchant capture configuration and saved Checkout configuration; webhook delivery; scheduler cadence/alerts/backlog; deployed rules/indexes/TTL; domain/DNS; backup/restore and retention; refund approval responsibility; billing/renewals; incident contacts. Current website screenshots and a clean-machine onboarding rehearsal are not completed by source inspection. The companion Admin User Guide and Service Access and Ownership Handover are now included in the four-volume publication. Publishing does not close these review items.
