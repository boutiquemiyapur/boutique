# Documentation plan

Status: proposed structure, not final manuals. Date: 2026-11-04, Asia/Calcutta. Source baseline: `7a8109d`. Companion: [evidence audit](PHASE-1-EVIDENCE-AUDIT.md). Existing documents are preserved and must not be treated as current without reconciliation.

## 1. Publishing architecture

Maintain editable Markdown as the technical source, HTML/CSS for controlled PDF layout, SVG or Mermaid source for diagrams, and approved anonymized screenshots. Release four separately versioned documents; an optional combined PDF can follow, but client staff should not need to read backend reference material to operate the admin UI.

Every release should record source SHA, document version/date, author/reviewer, verification scope and unresolved owner items. Source-defined behavior, isolated test evidence, hosted verification and owner statements must remain separately labelled. No secrets or real customer data in examples or assets.

| Deliverable | Audience | Estimated pages | Format |
|---|---|---:|---|
| Technical Architecture and Reference | Incoming developer/architect | 28-38 | Markdown + HTML/PDF |
| Developer Setup and Operations Guide | Maintainer/on-call developer | 16-22 | Markdown + HTML/PDF |
| Admin User Guide | Store operator/client | 14-20 | Editable source + illustrated PDF |
| Service Access and Ownership Checklist | Owner and receiving maintainer | 4-6 | Restricted editable checklist + PDF |

Total estimate: 62-86 pages, dependent on field/error appendix depth and approved screenshots. Estimates are not promises of final pagination. DOCX is optional only after a separately validated creation/rendering pipeline.

## 2. Technical Architecture and Reference table of contents

1. Document control, purpose, baseline and evidence legend
   1. Approved source versus deployed system
   2. Reading guide and glossary
2. System context and trust boundaries
   1. Browser, Firebase client, trusted Vercel APIs, Firebase Admin, Razorpay and Cloudinary
   2. External scheduler and owner-controlled services
   3. Public versus private data and credential placement
3. Repository architecture
   1. Bootstrap/App, StoreProvider and custom History API routing
   2. Pages/components/hooks/utilities
   3. Browser repositories/API clients and server domain services
   4. Shared types and normalization; dormant/demo code boundaries
4. Frontend feature and route reference
   1. Homepage, carousel, collections, discovery tabs
   2. Shop/category deep links, filtering, sorting
   3. Product gallery/options/pricing/reviews/tailoring
   4. Cart/wishlist ownership and data hydration
   5. Account/tracking/confirmation and guarded views
   6. CMS/public policies/contact/WhatsApp/SEO
5. Identity and authorization
   1. Email/password, persistence, reset and token refresh
   2. Admin claim lifecycle and server checks
   3. Owner/rules boundaries and Admin SDK bypass
6. Firestore schema reference
   1. Wrappers, IDs, timestamps and indexed fields
   2. Catalog/SKU/categories/coupons/CMS
   3. Profiles/cart/wishlist/reviews/enquiries
   4. Canonical and legacy orders
   5. Checkout/payment/reservation/movement/event records
   6. Cancellation/refund settings/history/reviews/audits
   7. Campaign/slug/assignment/publication indexes
   8. Rules matrix, declared indexes and deployed-parity caveat
7. Trusted checkout and financial workflows
   1. Intent idempotency, pricing and stock reservation
   2. Provider order creation and uncertain outcomes
   3. Signature/provider evidence and payment authority
   4. Raw signed webhook processing and event replay
   5. Reconciliation, expiry, late capture and review holds
   6. Server cart cleanup and recovery
   7. Cancellation approval and inventory restoration
   8. Effective refund gates, fresh review and confirmed execution
   9. Manual/provider refunds, observation and unknown-state recovery
8. API reference
   1. Common methods/auth/body limits/rate limits/errors
   2. Each of the twelve physical API files
   3. Rewritten admin campaign URL and handler dispatch
   4. Per-action request/response examples with synthetic data
   5. Side-effect warnings including GET reconciliation/status operations
9. Cloudinary and media lifecycle
   1. Admin signer and direct upload sequence
   2. File type/size/folder limits and reference persistence
   3. Responsive thumbnails, fallbacks and orphan-retention limitations
   4. Firebase Storage configuration versus active media path
10. Deployment architecture
    1. Build versus runtime environment; Production/test isolation
    2. Function routing/budget, .js server imports, sitemap and headers
    3. External scheduler dependency
11. Environment reference
    1. Names, purpose, consumers, requiredness and sensitivity
    2. Browser/server/platform-derived/test-only settings
    3. Provisioning and rotation references without values
12. Limitations, known drift and extension points
13. Source index, tests and change-impact checklist

Required diagrams: system context/trust-boundary diagram; frontend state/data flow; identity/admin authorization sequence; checkout/payment sequence; payment/reservation state transitions; webhook/reconciliation sequence; cancellation/refund sequence and gates; logical Firestore relationship diagram; upload sequence; Vercel rewrite/function routing diagram. Firestore diagrams must show logical references and subcollections, not imply relational foreign-key enforcement.

Required screenshots: one current public homepage and shop/product example; selected admin views only when safe access/anonymized fixtures are approved. Technical diagrams should carry more explanation than decorative screenshots.

Primary evidence: [App](../../src/App.tsx), [StoreContext](../../src/context/StoreContext.tsx), [types](../../src/types/index.ts), [rules](../../firestore.rules), [indexes](../../firestore.indexes.json), [payment service](../../server/payments/service.ts), [cancellation](../../server/orders/cancellation.ts), [HTTP/auth](../../server/payments/http.ts), [campaign service](../../server/sales/campaigns.ts), [media service](../../src/services/mediaUploadService.ts), [Vercel](../../vercel.json).

## 3. Developer Setup and Operations Guide table of contents

1. Scope, version, prerequisites and access checklist
2. Clone/checkout and dependency installation from lockfile
   1. Supported Node/npm version to confirm
   2. Windows PowerShell/npm.cmd conventions
3. Safe environment provisioning
   1. Test/Production Firebase isolation
   2. Server credentials and secret storage
   3. Browser configuration and build diagnostics
   4. Local offline behavior versus working integration environment
4. Running the application
   1. Vite frontend-only development
   2. API-capable development/preview strategy to validate
   3. Static preview limitations
5. Test strategy and commands
   1. Typecheck/build/function guard
   2. Pure/fixture suites and browser scripts
   3. Firestore emulator setup/Java/demo-project constraints
   4. Evidence capture and test-result interpretation
6. Common maintenance tasks
   1. Catalog/schema compatibility and normalization
   2. UI/routing/category/campaign changes
   3. Inventory/SKU concurrency constraints
   4. Media and CMS updates
   5. Dependency upgrades and regression boundaries
7. Deployment runbook
   1. Review/approval, scopes and build checks
   2. Rewrites/function budget/server imports
   3. Rules/index deployment as a separate controlled action
   4. Scheduler and webhook setup verification
   5. Read-only smoke checks versus financial/migration side effects
8. Troubleshooting decision trees
   1. Auth claims and permission denied versus missing index
   2. Environment mismatch and disabled Firebase
   3. Cloudinary signer/import/upload failures
   4. Pending/uncertain payment, late capture and reservation expiry
   5. Refund pending/unknown, settings conflict and review expiry
   6. Stale price/stock and cart recovery
   7. Routing, image fallback, browser and function-budget failures
9. Recovery and incident management
   1. Rollback and deployed-SHA identification
   2. Credential rotation and emergency disable procedures
   3. Backup/restore workflow with owner-confirmed tooling
   4. Logs, monitoring, scheduler backlog and escalation
10. Extension guide and handover rehearsal checklist

Required diagrams: local/test/Production environment map; deployment flow; troubleshooting trees; payment/refund recovery decision flow. Required screenshots: safe terminal examples and redacted dashboard configuration labels, never key values. References: [package scripts](../../package.json), [environment checks](../../server/payments/environment.ts), [Vite](../../vite.config.ts), [emulator config](../../firebase.payments.test.json), [test scripts](../../scripts/), [Cloudinary setup history](../../CLOUDINARY_SETUP.md) reconciled with current code.

## 4. Admin User Guide table of contents

1. Audience, permitted roles and safe operating principles
2. Signing in, password reset, session refresh and access troubleshooting
3. Navigation/dashboard and interpreting metrics/statuses
4. Product creation/editing
   1. Required fields, SKU, categories and saved attributes
   2. Pricing/MRP/discounts and validity checks
   3. Colors/sizes/tailoring/variant media
   4. Visibility, archival/deletion constraints and historical records
5. Categories and Shop by Collection
   1. Names, stable slugs, ordering and active state
   2. Populated eligibility, image selection and current UI limitations
6. Inventory and stale edits
7. Uploading product/banner/about media
8. Homepage banners and CMS content
9. Sale campaigns
   1. Draft/assignment/private preview
   2. Scheduling/publication/pause/expiry
   3. Overlapping prices and duplicate banner avoidance
10. Customer/enquiry handling and privacy
11. Orders, fulfilment and tracking
12. Cancellation requests and approval/rejection
13. Refund controls and operator confirmation
    1. Permission versus business approval
    2. Code/admin enablement, fresh review, amount confirmation
    3. Pending/unknown outcomes and when to escalate
14. Settings: low-stock threshold and checkout charges
15. Routine checks, common errors and escalation contacts
16. Quick-reference checklists/glossary

Required screenshots: sign-in, dashboard, product editor/variants/pricing, categories, inventory, media uploader, banners/content, campaign draft/preview, enquiries, order details/status, cancellation review, refund enablement/history and confirmation/error states. Use synthetic orders/customer data in isolated fixtures where feasible. An admin page visit can trigger migration: do not assume a Production capture session is read-only.

Required mini-diagrams: campaign lifecycle, order versus payment status, cancellation/refund decision flow. Sources: [admin components](../../src/components/admin/), [CMS repository](../../src/services/cmsRepository.ts), [refund controls](../../server/orders/refundSettings.ts), [cancellation eligibility](../../src/utils/cancellationPolicy.ts).

## 5. Service Access and Ownership Checklist table of contents

1. Handover parties, date and acceptance scope
2. Service register and owner/operator/billing responsibility
   1. GitHub and branch protections
   2. Vercel team/project/plan/scopes/rollback
   3. Firebase projects/IAM/providers/backups/rules/indexes
   4. Razorpay merchant/webhooks/refund authority/settlement support
   5. Cloudinary quotas/restrictions/retention
   6. Domain registrar/DNS/renewals
   7. Scheduler cadence/alerts/backlog ownership
3. Access invitation and least-privilege verification
4. MFA, recovery contacts and secure credential transfer process
5. Billing/renewals and continuity risks
6. Backup/restore objectives and recovery rehearsal
7. Revocation/rotation after transition
8. Open items, verification evidence and owner/recipient sign-off

Each row: service, environment, owner, maintainer role, billing contact, renewal/check date, recovery owner, verification method/date, open item and acceptance. Never include passwords, tokens, private keys or recovery codes. Screenshots are optional redacted role/membership views; no secret-bearing settings pages. No ownership will be invented from repository namespaces.

## 6. Accuracy and publishing quality gates

1. Source-to-section matrix with commit-pinned paths and concrete test references.
2. API inventory reconciled with all physical functions, rewritten URLs and shared handlers.
3. Schema reconciled across types, serializers, transactions, rules and indexes.
4. Explicit legacy/current/disabled/unverified labels; rewrite obsolete COD-only text.
5. Isolated functional tests for high-risk claims, never live payments/refunds.
6. Owner review for infrastructure, policies, recovery and responsibilities.
7. Secret scan of source, examples, links, screenshots, metadata and final PDF text.
8. Screenshots record URL/environment/date/viewport and are anonymized.
9. Export proof: page count, text boundaries, link annotations, consistent margins, headers/footers/page numbers and rendered-page visual inspection.
10. Receiving developer setup rehearsal in a clean isolated checkout; record failures and corrections.

## 7. Phase boundaries and approval

This phase creates an audit, plan and three-page publishing proof only. The proof is not the technical manual and does not certify Production functionality. Next phase, after owner approval: resolve questionnaire, confirm target release and style, draft the technical/developer volumes, validate claims using isolated tests, then prepare the illustrated admin and ownership volumes. Final release needs separate review/sign-off.
