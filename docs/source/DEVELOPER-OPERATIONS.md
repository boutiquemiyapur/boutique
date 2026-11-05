# AB Collection by Aadya Developer Setup and Operations Guide

| Document control | Value |
|---|---|
| Version | 1.1 published source edition |
| Date | 2026-11-04, Asia/Calcutta |
| Source baseline | `main`, `7a8109d87088707539eb3c2ba3bff48bfbe985b9` |
| Audience | Incoming developer and operational maintainer |
| Companion | [Technical Architecture and Reference](TECHNICAL-ARCHITECTURE.md) |
| Scope | Source-defined procedures; hosted details explicitly pending confirmation |

## Contents

1. [Scope prerequisites and access](#1-scope-prerequisites-and-access)
2. [Repository setup](#2-repository-setup)
3. [Environment provisioning](#3-environment-provisioning)
4. [Running the application](#4-running-the-application)
5. [Testing and validation](#5-testing-and-validation)
6. [Maintenance workflows](#6-maintenance-workflows)
7. [Deployment procedure](#7-deployment-procedure)
8. [Troubleshooting](#8-troubleshooting)
9. [Rollback recovery and incident handling](#9-rollback-recovery-and-incident-handling)
10. [Safe extension and handover rehearsal](#10-safe-extension-and-handover-rehearsal)
11. [Authoring verification record](#11-authoring-verification-record)

## 1. Scope prerequisites and access

This guide explains how to work on the repository without confusing a local build with a functioning hosted system. New purchases use Razorpay; historical COD is compatibility data only. Read the [financial invariants](TECHNICAL-ARCHITECTURE.md#7-checkout-payments-inventory-and-refunds) before touching checkout, orders, inventory or refunds.

Source links are relative to this document and refer to the baseline above. `PENDING OWNER VERIFICATION` means the repository cannot establish the required hosted or organizational detail. Procedures involving deployment, identity grants, rule/index changes, financial endpoints or operational data are instructions for an authorized future operator, **not actions performed during this authoring phase**.

### 1.1 Prerequisite matrix

| Requirement | Purpose / evidence | Status |
|---|---|---|
| Git and repository read access | Source checkout and version control | GitHub remote exists; ownership/permissions `PENDING OWNER VERIFICATION` |
| Node/npm compatible with lockfile and build tooling | Install, TypeScript, Vite and test runners | Authoring checks used Node 22.22.2/npm 10.9.7; this is observed, not a declared project-wide support policy |
| PowerShell on Windows, or adapted shell commands | Examples use npm.cmd to avoid blocked PowerShell npm.ps1 shims | Commands below assume repository root |
| Local dependencies installed from package-lock | Exact reproducible package resolution | [package.json](../../package.json), [lockfile](../../package-lock.json) |
| Installed Chrome or compatible browser | Existing CDP fixture suites | Browser path or GALLERY_BROWSER_EXECUTABLE override |
| Java and Firebase CLI for emulator tests | Firestore emulator | Version compatibility must match installed Firebase tools; Java was not detected on PATH during assessment |
| Separate test Firebase project and provider test configuration | Integrated non-Production development | Project/IAM/access `PENDING OWNER VERIFICATION` |
| Vercel project/team and dashboard access | API-capable integration/deployment | Team/runtime/plan/scopes `PENDING OWNER VERIFICATION` |

The repository does not declare a Node engines field establishing a support matrix. Before standardizing a runtime, inspect the installed Vite/Firebase tools' requirements and the actual Vercel runtime, then validate on a clean checkout. Source: [package.json](../../package.json), [Vite config](../../vite.config.ts).

### 1.2 Obtain access without copying secrets into the guide

Request appropriate invitations for GitHub, Vercel, Firebase test/Production, Razorpay test/merchant, Cloudinary and domain/scheduler administration. Record role/environment/purpose, not passwords or credential values. Prefer scoped test access first. Organization owner, billing contact, emergency contact, MFA/recovery, backup ownership and production approvals are all `PENDING OWNER VERIFICATION`.

Never request or paste service-account JSON, private keys, API secrets, webhook/scheduler secrets or recovery codes into tickets, screenshots or Markdown. Keep privileged credential files outside the repository. Source: [claim tool](../../scripts/set-admin-claim.mjs), [environment](../../server/payments/environment.ts), [gitignore](../../.gitignore).

## 2. Repository setup

### 2.1 Confirm the intended checkout

For a new workspace, obtain repository access, then use the configured remote location below. Its namespace is not proof of legal ownership.

```powershell
git clone https://github.com/boutiquemiyapur/boutique.git ab-collection
Set-Location ab-collection
git status --short
git branch --show-current
git remote -v
git rev-parse HEAD
```

`clone` creates the working copy. `Set-Location` enters it. The remaining commands inspect changes, branch, configured remotes and exact SHA. Do not clone over an existing directory or discard a maintainer's local changes. If reviewing this document's exact baseline in a clean checkout, use `git switch --detach 7a8109d87088707539eb3c2ba3bff48bfbe985b9`; create a work branch before implementation. The owner must confirm whether that SHA equals the approved deployed release.

### 2.2 Install dependencies

```powershell
node --version
npm.cmd --version
npm.cmd ci
```

`npm ci` installs from the lockfile and replaces node_modules; use it in a controlled checkout, not while another local process relies on that directory. It may execute dependency lifecycle scripts and requires registry access. Review install warnings according to the project's approved tooling policy. Do not replace the lockfile with an incidental `npm install` during onboarding. Installation was not rerun during documentation authoring because dependencies already existed.

Source: [scripts/dependencies](../../package.json), [lockfile](../../package-lock.json). No new application dependencies are required to read these Markdown manuals or edit Mermaid diagram sources.

### 2.3 Establish a clean baseline

```powershell
npm.cmd run lint
node scripts/check-vercel-function-budget.mjs
```

`lint` is the repository's TypeScript noEmit check, not a general ESLint/style audit. The guard counts deployable API files and fails above the local 12-function budget. Both are local checks and do not establish provider or database connectivity. Save result/date/SHA before changes; do not treat historical reports as today's pass. Source: [package.json](../../package.json), [budget guard](../../scripts/check-vercel-function-budget.mjs).

## 3. Environment provisioning

Editable map: [environments](../diagrams/11-environments.mmd). The full names/purpose/scope table is in [architecture chapter 11](TECHNICAL-ARCHITECTURE.md#11-environment-reference). No real values belong in this guide.

### 3.1 Select the operating mode first

| Mode | Intended use | What is and is not established |
|---|---|---|
| Unconfigured local | Compile/UI work with Firebase disabled | Local build can succeed without real data; not a complete commerce demo |
| Isolated fixture | Domain/API/component/browser tests with mocks | Synthetic records/providers; no merchant charge or live Firestore writes |
| Firestore emulator | Rules and transaction integration | Dedicated demo project/local port; not production IAM/Auth/provider coverage |
| Preview/development integration | Full non-Production Firebase and provider test flow | Requires isolated test projects/keys and API-capable hosting |
| Production | Approved customer-facing service | Explicit scope, live enablement, credentials, owner approval and hosted verification required |

[paymentMode](../../server/payments/environment.ts) selects live for `VERCEL_ENV=production`, test otherwise, rejects unknown/custom deployment scopes, and rejects a hosted VERCEL context missing scope. Live operations require `PAYMENTS_LIVE_ENABLED=true`. Removing that flag blocks normal validated payment operations; it is not a universal emergency stop for every database/API function.

### 3.2 Provision non-Production safely

1. Obtain approved test Firebase project/web configuration and test service identity through the owner's secure channel. Confirm it is distinct from Production.
2. Review [.env.example](../../.env.example) for names, and the [validator](../../server/payments/environment.ts) for actual requiredness. Do not assume all example values/defaults are current or safe to reuse.
3. If `.env.local` does not exist, create it from the template locally. Never overwrite an existing configuration during onboarding. Keep values untracked under [.gitignore](../../.gitignore).
4. Configure both isolation pins and selected browser configuration. For non-Production, test project and web key must be distinct from Production pins; selected project/API key must match test; test auth domain/bucket must satisfy validator defaults; app ID must pair with sender ID.
5. Privileged API runtime additionally needs matching FIREBASE_ADMIN_PROJECT_ID, approved service email/private key. Test service identity is constrained to the test project by the validator. Production IAM validity cannot be inferred from email format.
6. Configure Razorpay test mode credentials and the applicable webhook secret only in server runtime; no secret uses VITE_ prefix. Configure Cloudinary signer values and scheduler secret only if exercising those features in the approved isolated integration environment.
7. Restart the relevant dev process after environment changes. Rebuild browser assets when build-time public values change. Confirm scope/target using value-free diagnostics, not dumps of the environment.

Template creation, only when the destination is absent:

```powershell
if (Test-Path -LiteralPath .env.local) {
  Write-Output '.env.local already exists; review it securely without overwriting.'
} else {
  Copy-Item -LiteralPath .env.example -Destination .env.local
}
```

Populate approved values in a secure editor; the command does not configure them. Do not display file contents in captured logs. Local Vite `loadEnv` and inherited process.env are merged with process.env taking precedence. A stale shell variable can override a corrected local file. Source: [vite.config.ts](../../vite.config.ts).

### 3.3 Browser versus API configuration

Vite defines VITE_FIREBASE_ENV_VALIDATED from its validation result. Do not set this as an operator bypass. Public Firebase config is intentionally compiled into browser code; privileged credentials are not. Build only validates public Firebase isolation; runtime payment and Admin settings are validated by privileged operations. Source: [Firebase config](../../src/firebase/config.ts), [validator](../../server/payments/environment.ts).

A plain Vercel-style function runtime reads process.env. Vite reading `.env.local` does not prove a separately launched function runtime receives it. Confirm the API host's actual configuration and environment scope without printing values. Cloudinary historical NODE_OPTIONS workaround must be checked against the actual runtime, not copied as an unquestioned permanent requirement. Source: [signer](../../api/cloudinary/sign.ts), [historical setup](../../CLOUDINARY_SETUP.md).

### 3.4 Environment acceptance checklist

- Selected mode, browser project and server target are aligned.
- Production/test Firebase and web-key isolation checks pass.
- Test account access is least-privileged and never points to customer data.
- No emulator variables are injected into normal hosted runtime; validator rejects them.
- No service-account files or secret values appear in source, docs, logs or screenshots.
- Merchant-specific saved Checkout configuration referenced by [provider](../../server/payments/provider.ts) is available in the intended test mode: `PENDING OWNER VERIFICATION` until checked.
- Actual Vercel deployment scope, runtime and credential delivery are `PENDING OWNER VERIFICATION` until owner-confirmed.

## 4. Running the application

### 4.1 Frontend development

```powershell
npm.cmd run dev
```

Starts Vite on port 3000 and binds to 0.0.0.0 under [package scripts](../../package.json). Open the printed local URL. This exposes a dev server on network interfaces, so use the intended trusted local network/firewall policy. Stop with Ctrl+C. The command does not run `/api` handlers, provision Firebase or start payment services. If configuration is absent, an unavailable/empty catalog state is expected rather than sample Production data.

### 4.2 Production build and static preview

```powershell
npm.cmd run build
npm.cmd run preview
```

Build first runs the function-budget guard, then Vite emits dist/. It does not deploy. Preview serves the static bundle at the URL printed by Vite; it is not a complete Vercel Node API environment. A successful static build does not verify token authority, indexes, webhooks, live payment mode or scheduler operation. Existing bundle-size warnings must be reported honestly; do not suppress them to claim optimization.

Before running either against inherited variables, confirm they represent the intended non-Production configuration. Source: [Vite config](../../vite.config.ts), [environment validator](../../server/payments/environment.ts).

### 4.3 Full-stack integration environment

This repository contains no standalone local API server start script. Use an owner-approved API-capable environment for end-to-end testing. A typical Vercel workflow can use `vercel dev` after confirming project linkage and non-Production scope, but that exact local-host workflow is **not verified in this authoring phase**. Do not run project linking/env pulls as harmless diagnostics: they can modify local configuration or retrieve credentials.

Prefer isolated fixtures for routine behavior checks and a separately approved Preview deployment for full-stack integration. Vercel project/team/CLI permissions, local port, runtime and test credential availability are `PENDING OWNER VERIFICATION`. Source: [package scripts](../../package.json), [api entrypoints](../../api/), [Vercel configuration](../../vercel.json).

### 4.4 Inspect routes without financial side effects

Public homepage/shop/product routes are suitable for approved browsing with awareness of their data reads. `/api/payments/status`, `/api/payments/reconcile`, cancellation/refund actions and opening admin are not guaranteed read-only. Admin reload invokes legacy-order migration; GET reconciliation updates state. Never use those as unaudited Production smoke probes. Source: [status](../../api/payments/status.ts), [reconcile](../../api/payments/reconcile.ts), [admin reload](../../src/components/admin/AdminPortalPage.tsx), [CMS migration](../../src/services/cmsRepository.ts).

## 5. Testing and validation

### 5.1 Choose tests by change impact

Run the smallest relevant set, then broaden for shared financial/state changes. Tests must use fixtures or approved local/demo infrastructure. Read unfamiliar scripts before executing them; a friendly name is not isolation evidence. Source: [package scripts](../../package.json), [test files](../../scripts/).

| Command | What it verifies / notes |
|---|---|
| `npm.cmd run lint` | TypeScript noEmit across configured sources/scripts |
| `npm.cmd run build` | API budget and static compilation; no deployment |
| `npm.cmd run test:home-collections` | Eligibility/order/image selection helper regressions |
| `npm.cmd run test:product-pricing` | Price/MRP/discount consistency |
| `npm.cmd run test:shopping-ux` | Real provider/repository/component logic with deterministic hooks/auth/database adapters |
| `node scripts/admin-driven-catalog.test.mjs` | Catalog/schema/admin normalization and related presentation using adapters |
| `node scripts/inventory-management.test.mjs` | Inventory helper/concurrency presentation regressions |
| `node scripts/product-gallery.test.mjs` | Media/selection/gallery regressions |
| `npm.cmd run test:payments` | Foundation domain fixtures and environment/build-isolation tests; can take longer due to child builds |
| `npm.cmd run test:payment-client` | Client lifecycle and evidence-aware presentation |
| `npm.cmd run test:payment-webhook` | Raw-body handling and signed-event processing with local mocks |
| `npm.cmd run test:payment-security` | Adversarial financial/cancellation/refund invariants using fixture provider |
| `npm.cmd run test:cancellation-refunds` | Domain plus cancellation API adapters |
| `npm.cmd run test:refund-management` | Gates, fresh review, transport guards, UI/client and external refund evidence |
| `npm.cmd run test:sale-campaigns` | Eligibility/pricing/index mutation/public/admin API contracts |
| `npm.cmd run test:payment-emulator` | Rules and transaction integration against dedicated local Firestore emulator |

Node `.mjs` tests can import TS fixtures whose source imports emitted-style `.js` paths. When composing your own command across such suites, use the TS loader:

```powershell
node --import tsx --test scripts/payment-foundation.test.ts scripts/refund-management-api.test.mjs
```

Omitting `--import tsx` can produce ERR_MODULE_NOT_FOUND for `server/payments/service.js` even though the correct TypeScript source exists. Do not create generated .js application files to work around an incorrectly invoked test. Existing npm scripts provide the required loader for their mixed suites. Source: [package.json](../../package.json), [payment-fixture](../../scripts/payment-fixture.ts).

### 5.2 Browser fixtures

```powershell
npm.cmd run build
npm.cmd run test:home-collections-browser
npm.cmd run test:sale-campaigns-browser
npm.cmd run test:product-pricing-browser
node scripts/product-gallery-browser.test.mjs
```

These use compiled CSS and isolated local fixture servers with mock data/services. They are not screenshots proving the hosted store is current. Inspect each script for expected local ports and browser executable. Default Chrome path is Windows-specific; GALLERY_BROWSER_EXECUTABLE can select an installed compatible browser. Run after build completes because a concurrent build can replace dist assets while a fixture is reading them. Run timed campaign suites on their own when investigating a timeout. Artifacts/profiles/logs go into ignored node_modules/.cache directories. Sources: [collections browser](../../scripts/home-collections-browser.test.mjs), [campaign browser](../../scripts/sale-campaigns-browser.test.mjs), [pricing browser](../../scripts/product-pricing-browser.test.mjs), [gallery browser](../../scripts/product-gallery-browser.test.mjs).

Check overflow, independent scrolling, keyboard focus/activation, image fallbacks, filter identity, back/forward and refresh. A fixture pass validates the exercised frontend contracts, not hosted Firebase IAM, provider transport or Production merchant configuration.

### 5.3 Firebase emulator procedure

1. Confirm Java and approved Firebase CLI are installed. `java -version` and `firebase --version` inspect versions; they do not start a service. Use the Java version required by the installed emulator tooling; this repository does not pin it as an engines policy.
2. Ensure port 8189 is free and no unrelated emulator owns it. Do not stop an unrelated process to make a test pass.
3. Inspect [firebase.payments.test.json](../../firebase.payments.test.json): Firestore only, port 8189, UI disabled, rules from firestore.rules, single-project mode.
4. Run from repository root:

```powershell
npm.cmd run test:payment-emulator
```

The script uses `firebase emulators:exec --only firestore --project demo-ab-payments --config firebase.payments.test.json` and launches [payment-emulator-runner](../../scripts/payment-emulator-runner.mjs). It runs rules, payment, shopping, cancellation/refund, pricing and campaign emulator suites. The CLI manages startup/shutdown; first execution may need emulator downloads. Do not substitute a Production project ID or export real customer data into fixtures.

5. Check each runner exit code and emulator logs for actual error classification. Preserve a failing query/rule request rather than reporting every failure as permission-denied.
6. Confirm the emulator process stopped after the run. Keep emulator variables scoped to that process; normal server validation rejects them.

The emulator does not establish actual Firebase Authentication provider settings, service-account IAM, Razorpay transport, scheduled delivery or deployed index parity. Emulator execution was **not performed in this phase** because Java was not detected on PATH. That is a verification gap, not a passing result. Source: [runner](../../scripts/payment-emulator-runner.mjs), [rules tests](../../scripts/payment-rules.test.mjs).

### 5.4 Verification evidence discipline

Record command, source SHA, date, fixture/emulator/hosted scope, exit code, pass/fail count and material limitations. Preserve synthetic failure tests as expected behavior rather than treating their logged errors as a broken app. Do not include raw environment files, authorization headers, customer payloads or credential-bearing SDK messages. A passing build does not prove a webhook or refund worked. See [authoring record](#11-authoring-verification-record).

## 6. Maintenance workflows

### 6.1 Catalog fields and product pricing

1. Trace [Product type](../../src/types/index.ts), [normalization/storage projection](../../src/utils/productData.ts), [pricing](../../src/utils/productPricing.ts), [editor](../../src/components/admin/ProductEditor.tsx), [CMS writes](../../src/services/cmsRepository.ts) and display components.
2. Define backward compatibility for missing fields; do not invent sizes, colors, prices or attributes for older records.
3. Keep campaign transient fields out of permanent catalog saves. Preserve historical order item snapshots rather than rewriting them from current catalog values.
4. If a field changes payable amount/options/stock, update [trustedCheckout](../../server/payments/checkout.ts) and request validation, not just UI totals.
5. Run pricing, catalog, inventory, shopping and affected checkout tests before review. Never update Production records merely to prove a thumbnail or display change.

### 6.2 Inventory and SKU changes

The CMS save transaction reserves normalized SKU identity and checks expected inventoryVersion. Variant matrix stock is authoritative when present; aggregate stock is derived. Concurrent checkout can change stock while an editor is open. On stale error, reload and reconcile the intended edit; never force the old version through. Restoration must preserve product/variant identity and ledger state. Sources: [CMS transactions](../../src/services/cmsRepository.ts), [inventoryData](../../src/utils/inventoryData.ts), [restoration](../../server/orders/inventory.ts).

Do not delete or re-key historical order/reservation records to clean up an inventory problem. Use an approved, auditable repair plan after reproducing with synthetic data. There is no general documented database repair command in this repository.

### 6.3 Categories and navigation

1. Keep category name/slug matching compatible with existing products and URLs; do not casually rename in-use category strings.
2. Preserve [activeCategories](../../src/utils/categoryData.ts), exact product membership and saved sort order.
3. Use existing category route/filter mechanisms in [StoreContext](../../src/context/StoreContext.tsx), [Header](../../src/components/layout/Header.tsx), [listing](../../src/components/shop/ProductListingPage.tsx) and [collection row](../../src/components/home/ShopByCollection.tsx).
4. Verify click, keyboard activation, browser back/forward, direct URL and refresh after categories load asynchronously.
5. Test empty/hidden categories and missing/broken images. Current collection image selection is deterministic and does not require per-category subscriptions.

### 6.4 Campaign changes

Keep [CampaignService](../../server/sales/campaigns.ts), [eligibility/pricing](../../src/utils/saleCampaigns.ts), [public projection](../../api/sales.ts), [hook](../../src/hooks/useCampaignCatalog.ts) and [trustedCheckout](../../server/payments/checkout.ts) aligned. Update both forward assignments and reverse membership/publication indexes transactionally. Respect revision conflicts; reload rather than overwrite another operator's work.

Private preview is not publication. Published campaigns can be scheduled by time; expiry/paused/ended status must affect both frontend and server pricing. Preserve no-stacking/best-price behavior and stable slug links. Avoid duplicate manual banners for an automatically generated homepage campaign. Run campaign domain/API/browser suites and checkout pricing tests.

### 6.5 Media and CMS

Trace [upload service](../../src/services/mediaUploadService.ts), [signer](../../api/cloudinary/sign.ts), [MediaUploader](../../src/components/admin/MediaUploader.tsx) and [CMS persistence](../../src/services/cmsRepository.ts). Keep upload authorization separate from saving a record. Test progress/failure/fallback and reload persistence in an isolated environment. Changing/deleting a media reference does not prove asset deletion; orphan retention policy is `PENDING OWNER VERIFICATION`.

Public CMS documents must remain public-safe. Newsletter remains unconfigured until a separately designed and verified delivery integration is added. No fake delivery confirmation should be introduced while changing content.

### 6.6 Dependency upgrades

Use an isolated branch/checkout and preserve the prior lockfile. Review changelogs against official dependency documentation when implementing an upgrade; this guide does not assert the newest available versions. Assess Firebase Admin/ESM runtime compatibility, build-time environment diagnostics, Vite/Tailwind CSS output and browser fixture behavior. Run typecheck/build plus payment/refund/environment/catalog regression suites. Do not fix an API import failure by moving private SDK code into browser components.

## 7. Deployment procedure

Editable diagram: [deployment](../diagrams/10-deployment.mmd). These are controlled future procedures, not deployment authorization. Actual project/team/branch strategy, runtime/region, approvals, plan limits and credentials delivery are `PENDING OWNER VERIFICATION`.

### 7.1 Prepare a reviewable release

1. Confirm source branch/SHA and working changes; preserve unrelated/staged work.
2. Identify affected code/data contracts and whether any rule/index/schema change needs a separate migration plan.
3. Run appropriate tests, TypeScript, function guard and build under approved non-Production configuration.
4. Review the diff, security boundaries, secret exposure, legacy compatibility and documentation changes.
5. Prepare release notes with tested scope, known gaps and rollback target; obtain required owner/reviewer approval.

No git commit/push or Vercel deployment command was executed while authoring these manuals.

### 7.2 Preview release

Deploy through the owner's approved Git/Vercel workflow only after confirming the target project and test-only environment scope. If an approved CLI workflow is selected, `vercel` typically creates a Preview deployment, but project linkage/defaults and account permissions must be verified first. Do not assume a CLI command targets the right account from the local directory name.

Check the build/deployed SHA, environment isolation, static assets and public routes. Run approved synthetic full-stack flows with test Firebase and Razorpay test mode, not LIVE payments. Verify auth/rules and media using approved test records. Opening admin or saving CMS data is a write-bearing operation, even in a Preview environment; confirm it is the isolated test project before doing so.

### 7.3 Rules indexes and scheduler

Rules/index deployment is a separate operation from Vite/Vercel frontend deployment. In an approved environment, the explicit-target shape is:

```powershell
# TEMPLATE ONLY: replace the placeholder with the owner-approved project.
firebase deploy --only firestore:rules,firestore:indexes --project <APPROVED_PROJECT_ID>
```

Do not paste the template unchanged: angle brackets are placeholders, not real identifiers. Review rule/index diffs, test in the demo emulator, verify actual target and wait for necessary index readiness. Firebase Storage rules, if used, need their own approved deployment decision. Never use rules deployment as a shortcut for fixing mismatched auth configuration.

The external scheduler must call the reconciliation endpoint with its bearer secret, expected cadence and bounded backlog monitoring. Do not log its authorization header or put the secret in a query URL. Provider, cadence, timezone, retry policy and alerts are `PENDING OWNER VERIFICATION`; vercel.json has no scheduler definition. Source: [reconcile](../../api/payments/reconcile.ts), [Firebase config](../../firebase.json), [indexes](../../firestore.indexes.json).

### 7.4 Production release and post-release checks

1. Confirm approved artifact/SHA and an identified rollback release.
2. Verify Production configuration by names/scope/target comparisons; keep secret values private. Confirm browser/server project alignment and effective refund policy separately.
3. Confirm webhook URL/events/secret delivery and merchant capture settings through approved dashboard review; do not generate a live transaction to test by default.
4. Publish only through the authorized workflow. If the owner chooses CLI, `vercel --prod` is a Production action and requires the verified project/context and approval.
5. Verify static content, public routes, deep links, assets, metadata and deployed SHA. Check logs/monitoring for errors with privacy-safe evidence.
6. Verify scheduler delivery/log history under operational authorization. Do not invoke reconcile/status as a harmless GET/read probe.
7. Record release outcome and unresolved integration checks. Financial acceptance testing, if ever needed, requires its own explicit authorization and procedure.

No command in this guide establishes actual Production readiness without those confirmations. An installed Vercel CLI or valid build does not prove linkage, deploy rights, merchant setup or backend health.

## 8. Troubleshooting

Editable decision flow: [troubleshooting](../diagrams/12-troubleshooting.mmd). First record URL/action/time/SHA/environment and safe error code. Reproduce with synthetic data where possible. Do not post full tokens, request headers, private keys or customer order/address payloads.

| Symptom | Likely boundary / investigation | Safe next step and evidence |
|---|---|---|
| Firebase disabled locally | No validated isolated configuration | Check enabled mode and variable names/pins; do not copy Production config. [config](../../src/firebase/config.ts), [validator](../../server/payments/environment.ts) |
| FIREBASE_AUTH_KEY_ENVIRONMENT_MISMATCH | Selected web key does not exactly match pin; shell override possible | Compare privately using value-free diagnostics; inspect scope/quotes/whitespace flags. [Vite](../../vite.config.ts) |
| FIREBASE_SERVER_ENVIRONMENT_MISMATCH | Admin target differs from selected browser/project | Correct target credentials/config through secure channel; never disable validator. [environment](../../server/payments/environment.ts) |
| permission-denied | Wrong identity/claim/path or deployed rules | Reproduce exact request and identity in emulator; refresh claims; compare deployed rules only through authorized access. [rules](../../firestore.rules) |
| failed-precondition / requires index | Query/index boundary, not necessarily authorization | Capture exact query and suggested index privately; compare [indexes](../../firestore.indexes.json); seek reviewed index change |
| Admin menu visible but API denied | Stale claim/token, wrong Firebase project or server verification | Sign out/in or refresh token; verify correct project/claim; UI visibility is not server permission. [auth](../../src/firebase/auth.ts), [HTTP](../../server/payments/http.ts) |
| Signer ERR_REQUIRE_ESM / ERR_MODULE_NOT_FOUND | Server SDK/dependency ESM runtime/import graph | Inspect deployed Node runtime and .js emitted imports; reconcile historical NODE_OPTIONS advice. [signer](../../api/cloudinary/sign.ts), [Cloudinary history](../../CLOUDINARY_SETUP.md) |
| Signer succeeds, image not persisted | Direct upload or subsequent record save failed | Distinguish signer response, Cloudinary response and CMS save; verify test record after reload. [upload](../../src/services/mediaUploadService.ts) |
| REQUEST_TOO_LARGE / CONTENT_TYPE_REQUIRED | JSON/raw-body transport contract | Respect JSON bound/content type or exact webhook stream; never reserialize a signed body. [validation](../../server/payments/validation.ts), [rawBody](../../server/payments/http.ts) |
| PAYMENT_CREATION_IN_PROGRESS / PROVIDER_CREATION_UNCERTAIN | Same intent creation still running or response lost | Preserve intent and existing order; allow bounded recovery; do not create another charge. [create](../../server/payments/service.ts) |
| PROVIDER_CREATION_REQUIRES_REVIEW / PROVIDER_MAPPING_CONFLICT | Receipt search yielded uncertain/ambiguous mapping | Escalate with safe IDs and provider evidence under authorization; do not guess mapping |
| INTENT_CONFLICT / RETRY_PRICE_CHANGED | Business request/fingerprint/current pricing changed | Review intended selections/current prices; retain existing order until safe resolution; do not auto-generate a new intent |
| AUTHORIZED or pending after callback | No verified capture evidence; capture policy is external | Inspect approved test evidence/merchant settings; no capture API exists here. Never mark PAID manually |
| PAID but fulfilment blocked | Review flag, refund/cancellation hold or evidence inconsistency | Follow trusted status and cancellation policy; investigate late capture/reservation state. [fulfil](../../server/orders/fulfil.ts) |
| Captured but cart retained | Pending/skipped snapshot cleanup | Inspect cleanup state/owner/generation in isolated reproduction; preserve payment truth; never clear arbitrary cart lines. [recoverCart](../../server/payments/service.ts) |
| Expired stock hold persists | Reconciliation invocation/queue backlog or recovery failure | Check authorized scheduler history/nextCheckAt backlog, not a manual blanket restore. [reconcile](../../api/payments/reconcile.ts) |
| CANCELLATION_INELIGIBLE | Stage or timeline previously advanced | Verify entire timeline and policy; do not rewind stages to manufacture eligibility. [policy](../../src/utils/cancellationPolicy.ts) |
| ADMIN_REFUNDS_DISABLED / LIVE_REFUNDS_DISABLED | Effective persisted or code gate blocks sends | Obtain approved policy decision; never toggle on merely as diagnosis. [settings](../../server/orders/refundSettings.ts) |
| REFUND_SETTINGS_CHANGED / REFUND_QUOTE_CHANGED | Revision, provider balance or mapping changed | Refresh authoritative review; do not replay stale confirmation. [cancellation](../../server/orders/cancellation.ts) |
| REFUND_REVIEW_EXPIRED_OR_INVALID | Five-minute review expired or bound to another admin/order | Obtain a fresh eligible review through approved workflow; no date edits |
| UNKNOWN / MANUAL_REVIEW refund | Transport uncertainty/external refund/mapping/timestamp issue | Observe provider refunds before any send; fresh review only when eligible; never blindly retry |
| API budget failure | More than twelve physical functions | Consolidate shared handlers outside api/ without weakening auth; preserve rewrite order. [guard](../../scripts/check-vercel-function-budget.mjs) |
| Deep link shows wrong category/404 | Slug normalization, active category snapshot or SPA rewrite | Check parser, latest ref and URL; test back/forward/refresh in local fixture. [StoreContext](../../src/context/StoreContext.tsx) |
| Test imports missing service.js | `.mjs` suite imports TS fixture without loader | Use `node --import tsx --test ...`; do not alter application import architecture |

### 8.1 Practical investigation examples

**Category click works but refresh fails:** inspect the resulting `/collections/{slug}` URL, confirm that category is active and slug saved, then test `navigateFromUrl` after the category subscription emits. Verify Vercel catch-all ordering. A local click-only test cannot establish hosted refresh behavior.

**Payment modal closes while payment later succeeds:** closure is a dismissed/pending UI outcome. Preserve order/cart while waiting for trusted provider synchronization. Signed webhook or authorized reconciliation may establish captured evidence later. No browser action should mark paid, decrement stock again or automatically open a second attempt.

**Refund API returned a timeout:** the request may have reached Razorpay. Inspect matching provider refund ID/receipt and authoritative order state through an approved workflow. A timeout is UNKNOWN, not evidence that no money moved. Replaying a previous confirmation is not the recovery procedure; observation and a fresh eligible review are separate.

**Inventory editor rejects a save:** checkout or another admin may have advanced inventoryVersion. Reload the current product/variant matrix and reapply the intended correction after review. Bypassing expectedVersion can overwrite reservations and is not a safe resolution.

## 9. Rollback recovery and incident handling

### 9.1 Distinguish code rollback from data recovery

Vercel rollback/promotion operates on deploy artifacts; it cannot undo provider payments, processed refunds, stock movements or schema changes. Before rollback, compare the candidate code's expected schema, environment pins, webhook behavior and refund gates with current records. Rolling back to the obsolete COD-only generation is not a valid financial recovery plan.

Exact deployment promotion/rollback permissions and UI/CLI procedure are `PENDING OWNER VERIFICATION`. Do not invent a deployment ID. Obtain the approved release identifier through the dashboard, preserve current logs/evidence, get authorization, switch to the approved compatible artifact and verify public routes/deployed SHA. Continue monitoring webhooks and queues; do not delete recent records to make older code appear consistent.

### 9.2 Payment or refund incident

1. Record scope/time/deployment/SHA, safe order/provider IDs and error codes; restrict customer details to approved secure channels.
2. Identify whether the problem is display, identity, pricing, provider transport, queue delivery, inventory ledger or refund control.
3. Preserve checkout fingerprints, event evidence, reservations and audits. Never edit amount/paymentStatus/refund IDs manually as a shortcut.
4. Check current provider evidence under explicit operational access. Match order/payment/currency/amount and refund receipt/ID; do not send another financial request merely to test.
5. For suspected unsafe new sends, seek emergency approval to change the appropriate gate/config/code. Persisted refund OFF blocks new sends but cannot recall requests already accepted by provider. PAYMENTS_LIVE_ENABLED failure blocks validated payment operations and may also stop recovery handlers; assess consequences before using it as a broad stop.
6. Reproduce with synthetic fixtures, propose a repair with invariants/audit/rollback, and obtain approval before operational mutations.
7. Record resolution and remaining verification; notifications/escalation owner are `PENDING OWNER VERIFICATION`.

Sources: [environment gate](../../server/payments/environment.ts), [refund code gate](../../server/orders/refundPolicy.ts), [settings](../../server/orders/refundSettings.ts), [provider transport](../../server/payments/provider.ts), [services](../../server/payments/service.ts).

### 9.3 Credential rotation and loss of access

Use provider-approved rotation with identified owner/maintainer, environment scope and recovery access. Update only the intended secret store, verify target/mode privately and redeploy/restart as required by that host. Webhook secret rotation must coordinate dashboard and verifier; observe delivery failures during the transition. Do not publish old/new values in tickets or retain downloaded service credentials inside the project. Revoke former maintainer access only after handover acceptance and verified recovery access.

Provider-specific rotation order, key overlap capability, MFA recovery, Vercel runtime reload and responsible contacts are `PENDING OWNER VERIFICATION`. These generic controls are not a claim that a working account-recovery process already exists.

### 9.4 Backup and restore

No repository-controlled recurring Firestore/Cloudinary backup/restore procedure is established by these files. Actual backup coverage, retention, encryption, RPO/RTO and restoration access are `PENDING OWNER VERIFICATION`. Do not invent commands or claim backups exist.

Before any approved restore, identify point-in-time target, isolate a restore destination, reconcile post-backup provider payments/refunds and inventory movements, test schema/rules against restored data, and obtain explicit cutover approval. Restoring an older order database must not lose evidence of money that already moved. Restore drills should use synthetic or approved anonymized data and avoid connecting restored jobs to LIVE providers.

## 10. Safe extension and handover rehearsal

### 10.1 Extension checklist

| Change | Update together | Required validation |
|---|---|---|
| New route | AppView, pathForView, navigateFromUrl, App mapping/guards, Header links, SEO/sitemap if public | Navigation/back/forward/direct refresh and unauthorized access |
| Catalog field/options | Types, normalize/storage, editor, display, cart resolution and trusted checkout if relevant | Old records, missing optional values, stock/pricing/selection |
| New API action | Body allowlist, auth/ownership/admin, rate limit, failure contract, side-effect boundaries | Malformed/unauthorized/replayed/racing requests |
| Payment/refund change | Provider evidence mapping, state machine, ledger/idempotency, UI outcome, recovery/queue | Synthetic capture/refund uncertainty, stale versions, replay, late evidence |
| Campaign price mode | Validation, memberships/indexes, public projection/hook, trusted checkout | Overlap/expiry/best-price/no permanent product mutation |
| Media behavior | Sign target, client upload, record persistence, thumbnail/fallback | Broken/missing media, isolation and authorization |
| Infrastructure/rules | Environment pins, rules/index config, deployment plan and recovery | Emulator plus separately approved hosted verification |

Do not create a parallel category system, a browser financial write path or a second source of permanent catalog pricing. Extend shared utilities where their existing consumers depend on the contract. Source locations are mapped in the [architecture manual](TECHNICAL-ARCHITECTURE.md).

### 10.2 Receiving developer rehearsal

Have a developer unfamiliar with the code perform the following without undocumented oral steps:

1. Clone the approved commit and install from lockfile.
2. Run typecheck/function guard and a fixture suite.
3. Explain why local Vite/static preview does not execute APIs.
4. Provision the approved isolated test environment without exposing values.
5. Trace a category route and a trusted checkout from UI to server/database.
6. Run the emulator suite when Java is configured, and classify permission versus index failure.
7. Diagnose a fixture payment/refund uncertainty without creating a live transaction.
8. Explain code rollback versus financial/data recovery and identify missing owner answers.

Record each failed step, fix the instruction and repeat. A successful clean-machine rehearsal is **not yet completed** and remains a handover acceptance gap.

### 10.3 Review gaps and companion volumes

The companion [Admin User Guide](ADMIN-USER-GUIDE.md) and [Service Access and Ownership Handover](SERVICE-OWNERSHIP-HANDOVER.md) are included in this publication. Current hosted screenshots, staff approval procedures, identity membership, billing, domain/scheduler ownership and recovery tooling remain `PENDING OWNER VERIFICATION`. Resolve these facts and authorize safe screenshot arrangements before treating the handover as accepted. PDF publication does not establish hosted verification or owner sign-off.

## 11. Authoring verification record

This section preserves the Phase 2 authoring checks as dated historical evidence, not a fresh Phase 4 test run or blanket Production acceptance. Phase 4 results are recorded separately in the release QA report. Source baseline/date are at the top of this guide. Logs are in ignored `node_modules/.cache/phase2-docs/`; synthetic denial/error cases may intentionally log failures while their assertions pass.

| Check | Actual result / scope |
|---|---|
| TypeScript `npm.cmd run lint` | Passed; noEmit, no hosted operation |
| Domain checks | 111 passed: payment foundation, refund management/security, cancellation, campaign/pricing and collection helpers |
| API/client/UI checks | 67 passed with `node --import tsx --test`: webhook, payment client/presentation, refund APIs/UI/client/manual provider, cancellation API and sales API |
| Environment checks | 16 passed with isolated fixtures/child builds; no real merchant connection |
| Admin catalog | 23 passed with test adapters |
| Shopping UX | 32 passed with deterministic auth/database/provider boundaries |
| Total assertions reported by these suites | 249 passed, zero failed in the final correctly invoked runs |
| Initial invocation correction | First mixed `.mjs` API command lacked tsx loader: four suite load failures, not accepted as a pass. Corrected command passed all 67; no application fix needed |
| Function budget | Local guard passed, 12/12 physical entrypoints; current hosted plan still pending owner verification |
| Application source/staging preservation | Pre-existing document and tracked-file hashes unchanged; pre-existing staged diff hash unchanged |
| Documentation links | 385 local links resolved, including 29 Markdown heading destinations; no external-link availability claim |
| Diagram inventory/source references | 12 editable Mermaid files; all 46 source-comment references resolve; diagram type/header checks pass |
| Secret-pattern screening | Passed on both manuals and all diagram sources; no real credential values or customer records used |
| Diagram rendering at Phase 2 | Not performed then; Phase 4 renders all twelve diagrams and records results separately |
| Not performed | LIVE payment/refund; hosted endpoints; Production console/data changes; emulator run; fresh browser screenshots; clean-machine onboarding; final PDF generation |

This authoring run does not claim tests not listed here passed. No standalone Production build was invoked for this documentation-only change; environment tests exercised their own isolated child builds. A new test/build run is required when application code changes. Future maintainers should update this table only with dated, reproducible evidence and avoid replacing missing verification with assumed service ownership or settings.
