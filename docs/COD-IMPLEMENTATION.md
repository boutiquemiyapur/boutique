# Cash on Delivery implementation

Date: 29 November 2026, Asia/Calcutta. Local source baseline: `ea77185`. This change has not been committed, pushed or deployed, and no Production data or service settings were modified.

## Audit and scope

- Razorpay continues through `api/payments/create-order.ts`, `server/payments/service.ts` and existing verification/webhook/reconciliation paths. No credentials or provider configuration changed.
- `api/orders/create.ts` previously returned `COD_DISABLED`. It now handles COD order creation and COD settings without adding a serverless function. The project remains at 12/12 Vercel functions.
- Existing authoritative pricing, sale prices, stock/options, tailoring, coupons and configured charges are reused through `server/payments/checkout.ts`. No shipping or coupon rule changed.
- There is no implemented loyalty-points redemption, coupon redemption counter or usage-reservation system in the current checkout. Those business rules were not invented. Unknown fields such as loyalty points are rejected.
- Existing fulfilment and cancellation already distinguish COD from Razorpay. The COD inventory ledgers are compatible with their exactly-once stock restoration. Historical COD data and labels remain readable.

## Admin operation after an approved release

1. Sign in with an existing authorized Firebase admin account.
2. Open **Admin > Settings** and find **Payment Methods**.
3. Use **Cash on Delivery (COD)** to enable or disable new COD purchases. The initial state is OFF when no trusted setting exists.
4. Wait for the saved status/success message. If a request fails or another admin changed the revision, use **Refresh payment methods** and review the current value before retrying.

Only the trusted `admin === true` token claim permits the settings mutation API. Settings are stored in `paymentSettings/control` with revision, author, date and per-revision history. Browser Firestore access to this collection is denied, including for admins. Razorpay is always enabled by application logic and has no toggle. Disabling COD does not cancel existing orders or change their financial state.

## Customer and order behavior

Online Payment is selected by default. Checkout loads COD availability through an authenticated API. When COD is disabled, missing, malformed or unavailable, only Online Payment is offered. An already-open checkout may retain its earlier COD selection; the server rechecks current enablement inside the order transaction and refuses new COD orders after OFF.

The server recalculates the entire payable amount. A client expected-total value only detects price changes; it never sets prices. A mismatch rejects placement before stock/order writes and asks the customer to review the updated cart. COD does not open Razorpay or create a provider order/payment attempt. It creates a canonical order with `paymentMethod: cod`, `paymentProvider: cod`, `paymentStatus: Pending`, and `codOrderVersion: 1`. UI labels say **Pending Collection / Unpaid** and the total remains payable on delivery.

COD stock is consumed atomically with the order. Reserve/consume inventory movements allow the existing cancellation approval to restore stock exactly once. COD has no payment-expiry release job. Purchased cart quantities are removed in the same transaction; unrelated or unmatched cart lines remain. No frontend cart clearing or financial status write is introduced.

Retries reuse the existing intent/order and do not deduct stock or clear cart again. The shared intent namespace rejects changing an existing attempt between COD and Razorpay; customers should review/cancel that existing attempt through the normal cancellation process before changing methods. A retry of an already-created COD order returns that order even if COD was subsequently turned OFF; it does not create another order.

Admin Orders shows payment method, unpaid/collection status, total and normal fulfilment status. Delivery does not mark a new COD order paid. No payment-collection recording capability exists in the current admin flow, and none was invented. These orders do not count as captured online revenue or paid completed sales. Collection/settlement recording would require a separately agreed workflow. COD cannot pass Razorpay verification or trigger provider capture/refund execution. Its normal cancellation needs no provider call and records refund `NOT_REQUIRED`.

## Local verification

- 230 tests passed in the first combined payment/security/refund/cancellation/pricing/campaign/shopping run, including nine new COD service/API tests.
- The shopping suite was rerun after adding COD provider integration checks: 34/34 passed (two new checks for dispatch, repeat submission, failed creation and account switching).
- Final focused COD service/API rerun: 10/10 passed, including rollback of the entire order/stock/cart transaction on a cart-write failure and strict payment-method/expected-total validation.
- Firestore emulator: all seven existing/new runner scripts passed against `demo-ab-payments` at `127.0.0.1:8189`, including 163 authorization checks and real COD transaction contention, idempotency, cart cleanup, cross-method conflicts and cancellation restoration.
- The Firebase CLI startup stalled before launching the emulator. The already-installed Java Firestore emulator was launched directly with the repository rules and dedicated demo project; the same runner then passed. SDK metadata-lookup warnings did not fail the tests. No live financial provider was used.
- Chromium: actual checkout/settings components with synthetic data and intercepted APIs passed at 320, 375, 390, 430, 768, 1024 and 1440px. Verified COD ON/OFF, online fallback, selected submit method, admin enable/disable, settings errors and no horizontal page overflow. Mobile/desktop review images are local ignored test evidence, not Production captures.
- TypeScript and production build pass. The existing large JavaScript-chunk warning remains; no dependencies were added.

Commands:

```powershell
node --import tsx --test scripts/cod-orders.test.ts scripts/cod-api.test.ts
node scripts/shopping-ux.test.mjs
npm run lint
npm run build
node scripts/cod-browser.test.mjs
```

The existing `npm run test:payment-emulator` runner now also includes `scripts/cod-emulator.test.ts`; provision the existing Java/Firebase CLI tooling first. Emulator tests assert the local host/demo project and must never target Production.

## Review and release boundaries

Review the new code and rules together before an independently authorized release. COD stays default OFF until an authorized admin enables it; no manual database seeding is needed. The actual deployed configuration, operator walkthrough and live COD order placement have not been verified. No LIVE payment, refund, capture, service-setting change, commit, push or deployment was performed. Existing final handover PDFs are preserved historical artifacts and were not regenerated for this feature.

## Changed files and rationale

| Files | Purpose |
|---|---|
| `api/orders/create.ts`, `server/orders/cod.ts` | Strict authenticated COD/settings API, admin-only enablement, authoritative totals and atomic idempotent placement |
| `firestore.rules` | Explicit server-only payment settings/history boundary |
| `server/payments/service.ts` | Reject COD before any Razorpay reconciliation attempt |
| `src/services/codClient.ts` | Authenticated, account-bound COD settings/placement requests and clear failure messages |
| `src/components/checkout/PaymentMethodSelector.tsx`, `src/components/checkout/CheckoutPage.tsx` | Conditional COD choice, always-available online choice, selected-method feedback and submit behavior |
| `src/context/StoreContext.tsx` | Dispatch COD separately, retain in-flight submit protection and trusted order state without opening Razorpay |
| `src/types/index.ts`, `src/utils/paymentState.ts` | Distinguish new unpaid COD placement from captured payment and historical COD presentation |
| `src/components/admin/AdminCodSettings.tsx`, `src/components/admin/AdminPortalPage.tsx` | Accessible COD control in Settings with loading, conflict, success and failure states |
| `src/components/admin/AdminOrders.tsx` | Payment method/status labels and inclusive COD filter |
| `scripts/cod-orders.test.ts`, `scripts/cod-api.test.ts`, `scripts/cod-emulator.test.ts`, `scripts/cod-browser.test.mjs` | Focused COD security, transactional and responsive browser coverage |
| `scripts/shopping-ux.test.mjs`, `scripts/payment-rules.test.mjs`, `scripts/payment-emulator-runner.mjs` | Extend existing regression harnesses for COD dispatch, settings denial and emulator execution; no existing assertion weakened or removed |
| `docs/COD-IMPLEMENTATION.md` | Audit, operating steps, test evidence and release limitations |
