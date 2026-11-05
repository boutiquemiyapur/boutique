# AB Collection by Aadya Service Access and Ownership Handover

| Document control | Value |
|---|---|
| Version | 1.3 published scope-clarified edition |
| Date | 2026-11-05, Asia/Calcutta |
| Source baseline | `main`, `7a8109d87088707539eb3c2ba3bff48bfbe985b9` |
| Audience | Client owner, outgoing/receiving developer and approved service administrators |
| Status | Owner confirms account handover complete and deployed website accepted; detailed technical items remain open; backup/recovery responsibility Not included in the current project scope |
| Related manuals | [Admin User Guide](ADMIN-USER-GUIDE.md), [Technical Architecture](TECHNICAL-ARCHITECTURE.md), [Developer Operations](DEVELOPER-OPERATIONS.md) |

## Owner confirmation status

Recorded 5 November 2026 (Asia/Calcutta) from the owner instruction in this conversation. The client owns **GoDaddy, GitHub, Vercel, Firebase, Cloudinary and Razorpay**, pays recurring service bills, and exclusively controls store admin access. **Account handover is complete. The client has accepted the deployed website.** All sixteen existing S01-S16 screenshots are verified by the owner as actual Production-environment screenshots. **Pavan is responsible for future maintenance and technical support. Backup and recovery responsibility: Not included in the current project scope.**

Evidence class: owner statement, not an independent hosted inspection. See the ten dated [owner-confirmed facts](../planning/publishing/OWNER-VERIFICATION-CHECKLIST.md#owner-confirmed-facts) and per-item remaining questions. Specific account/project identifiers, technical roles/permissions, deployed SHA, plan terms, original transfer/acceptance/capture dates, SLA/support hours/fees, asset licensing and recovery tooling/tests were not supplied. Pavan's support role does not grant admin or service privileges. The synchronized Ownership PDF is version 1.3; owner statements and remaining technical items are retained.

## Contents

1. [Purpose evidence and transfer rules](#1-purpose-evidence-and-transfer-rules)
2. [Service and responsibility register](#2-service-and-responsibility-register)
3. [GitHub](#3-github)
4. [Vercel](#4-vercel)
5. [Firebase](#5-firebase)
6. [Razorpay](#6-razorpay)
7. [Cloudinary](#7-cloudinary)
8. [Domain GoDaddy and DNS](#8-domain-godaddy-and-dns)
9. [External scheduler](#9-external-scheduler)
10. [Analytics and other integrations](#10-analytics-and-other-integrations)
11. [Environment provisioning](#11-environment-provisioning)
12. [Backup recovery and continuity](#12-backup-recovery-and-continuity)
13. [Access transfer and revocation](#13-access-transfer-and-revocation)
14. [Acceptance and sign-off](#14-acceptance-and-sign-off)
15. [Evidence and publication requirements](#15-evidence-and-publication-requirements)

## 1. Purpose evidence and transfer rules

This checklist separates source implementation from actual service ownership and operating responsibility. A repository namespace, public domain, deployed page or working admin login does not establish who owns an account, pays its bills or can recover it.

Every unknown is marked `PENDING OWNER VERIFICATION`. Complete the register using authorized account review and owner confirmation; do not guess. Client ownership/billing/admin control and Pavan's future maintenance/support role are confirmed above; other unassigned role names remain proposed responsibilities. No handover field requires secret values.

**Never include passwords, API keys, access tokens, private keys, MFA recovery codes or credential-bearing URLs in this document.** Transfer credentials through the owner's approved secure mechanism, separately from documentation. Where proof is needed, record the verification date, role/environment and a redacted evidence reference instead of copying secret pages.

The procedures below are proposed acceptance activities requiring approval. None was executed by writing this document. No live payment/refund, Production console login, account transfer, deployment, DNS change or revocation was performed by this documentation update. The owner separately confirms account handover is already complete.

### Evidence classes

| Class | What it establishes |
|---|---|
| Repository evidence | Which services and configuration boundaries the code references |
| Owner statement | Who is responsible or approves a policy; record date and confirmer |
| Authorized hosted review | Observed account role/configuration at a point in time, with redacted evidence |
| Recovery rehearsal | A specifically scoped test, preferably isolated, of a documented process |

An owner statement is not a tested restore. A test-mode payment is not proof of LIVE merchant settlement. Source/version baseline is not a verified Production release. See [technical evidence boundaries](TECHNICAL-ARCHITECTURE.md#1-purpose-and-evidence).

## 2. Service and responsibility register

Account handover for the named services is owner-confirmed complete. Complete the remaining technical fields separately; ownership does not prove recoverability. Backup and recovery responsibility is Not included in the current project scope.

| Service / environment | Repository evidence | Account owner / responsible maintainer | Billing / renewal owner | Access and recovery verification |
|---|---|---|---|---|
| GitHub source repository | Configured location `https://github.com/boutiquemiyapur/boutique.git`; local Git configuration only | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Vercel project / Preview and Production | [vercel.json](../../vercel.json), [API files](../../api/) | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Firebase Production and test projects | [client config](../../src/firebase/config.ts), [server isolation](../../server/payments/environment.ts) | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Razorpay merchant / test and live modes | [provider](../../server/payments/provider.ts), [payment service](../../server/payments/service.ts) | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Cloudinary media account | [upload client](../../src/services/mediaUploadService.ts), [signer](../../api/cloudinary/sign.ts) | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Domain registrar / GoDaddy (owner-confirmed) | GoDaddy/client ownership confirmed by owner; source alone does not establish DNS host | Client owner; Pavan: future technical maintenance/support (owner-confirmed) | Client pays recurring bills; exact plan/renewal dates PENDING OWNER VERIFICATION | Account handover complete (owner statement); detailed roles/tested recovery unverified; backup/recovery responsibility: Not included in the current project scope |
| Authoritative DNS and TLS/domain mapping | No ownership proof in source | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION |
| External reconciliation scheduler | [GET reconcile](../../api/payments/reconcile.ts); no cron declaration in [Vercel config](../../vercel.json) | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION |
| Analytics / tag managers / monitoring | No analytics/tag installation found in inspected active entrypoints/config; external injection remains unknown | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION | PENDING OWNER VERIFICATION |
| Backups / logs / secure secret store | No complete owner-operated recovery configuration established by repository | Backup/recovery responsibility: Not included in the current project scope; logging/provisioning roles PENDING OWNER VERIFICATION | Client pays recurring service bills; no backup/recovery service subscription or coverage is committed | Not included in the current project scope for backup/recovery responsibility; no recovery rehearsal included or certified |

For each service, record the following outside any secret-bearing page: approved account/project identifier, environment, owner role, receiving maintainer role, billing contact, plan, renewal/check date, recovery custodian, verification method/date, outstanding risks and accepting owner. Account identifiers may be kept in a restricted register when they expose private operational information.

## 3. GitHub

**Purpose:** Ensure the client controls the source and can replace a maintainer. **Prerequisites:** Authorized owner participation and verified receiving developer identity.

### Checklist

- [x] Client owns GitHub; account handover is complete (owner statement, 2026-11-05).
- [ ] Legal account identifiers, final repository location/transfer history and technical permissions: `PENDING OWNER VERIFICATION`.
- [ ] Confirm client-approved repository access, receiving developer role and permitted branches: `PENDING OWNER VERIFICATION`.
- [ ] Confirm default/release branches, protections, required reviews/checks, force-push policy and emergency process: `PENDING OWNER VERIFICATION`.
- [ ] Inventory GitHub Apps, deploy hooks, automation credentials and access held by former staff without copying tokens: `PENDING OWNER VERIFICATION`.
- [ ] Confirm any repository-to-Vercel integration owner survives the handover: `PENDING OWNER VERIFICATION`.
- [ ] Verify receiving developer can read/clone the intended repository and identify the approved commit without committing or pushing just to test access.
- [ ] Review commit history/secret handling under an approved process; do not include a secret in the report if found.
- [ ] Record source/document baseline, owner confirmation date and remaining access restrictions.

**Expected evidence:** Role/invitation accepted, intended source available, approved baseline recorded, protections and deployment integration understood. **Common mistake:** Treating the `boutiquemiyapur` namespace as proof of client ownership. **Safety:** Do not transfer/delete repositories or remove the last owner without separate authorization and recovery verification.

Repository conventions: [package scripts](../../package.json), [gitignore](../../.gitignore), [developer setup](DEVELOPER-OPERATIONS.md#2-repository-setup).

## 4. Vercel

**Purpose:** Transfer the ability to inspect, release and recover hosting. **Prerequisites:** Client-controlled team/project and approved deployment responsibilities.

### Checklist

- [x] Client owns Vercel and pays recurring service bills (owner statement, 2026-11-05).
- [ ] Specific team/project identifier, plan, billing contact role and renewal date: `PENDING OWNER VERIFICATION`.
- [ ] Confirm allowed receiving-developer role and deployment/rollback permissions: `PENDING OWNER VERIFICATION`.
- [ ] Identify deployed Production SHA and approved rollback deployment. Do not assume local `7a8109d` is deployed: `PENDING OWNER VERIFICATION`.
- [ ] Confirm connected Git repository, release branch, build/install/output settings, Node runtime, region and any dashboard overrides: `PENDING OWNER VERIFICATION`.
- [ ] Confirm Preview/development and Production environment scopes without exposing values: `PENDING OWNER VERIFICATION`.
- [ ] Confirm function/runtime/time limits, usage alerts, log retention and cost ownership: `PENDING OWNER VERIFICATION`.
- [ ] Compare domain mappings and the admin-campaign/sitemap/SPA routing with source.
- [ ] Confirm who approves a release, who operates rollback and how after-hours incidents are escalated: `PENDING OWNER VERIFICATION`.

**Source facts:** The local build guard targets twelve physical functions. Admin sale-campaigns is a rewrite to the sales function, not a thirteenth entrypoint. Private routes have noindex headers. The reconciliation handler declares maxDuration 300; actual plan entitlement and scheduler delivery are not proven by that declaration. Sources: [Vercel routing](../../vercel.json), [function guard](../../scripts/check-vercel-function-budget.mjs), [Vite](../../vite.config.ts), [reconciliation](../../api/payments/reconcile.ts).

**Expected evidence:** Redacted project roles/settings, approved deployed/rollback release references, documented scopes and billing owner. **Safety:** A Preview deployment must not silently use Production Firebase. A code rollback cannot undo a payment, refund, stock movement or database schema change. No deployment is authorized by this checklist.

## 5. Firebase

**Purpose:** Ensure identity/data control, access continuity and safe recovery. **Prerequisites:** Approved owners for separate Production/test projects and a receiving maintainer with only the necessary role.

### Checklist

- [ ] Client owns Firebase (owner-confirmed); confirm Production/test project identities and isolation: `PENDING OWNER VERIFICATION`.
- [ ] Review IAM roles, service accounts and privileged key custodians without copying private material: `PENDING OWNER VERIFICATION`.
- [ ] Confirm Authentication email/password enablement, authorized domains, account recovery/email delivery and any additional providers: `PENDING OWNER VERIFICATION`.
- [ ] The client exclusively controls store admin access (owner-confirmed); identify the approved account roster and technical trusted-claim grant/revoke process: `PENDING OWNER VERIFICATION`.
- [ ] Compare deployed Firestore rules and indexes with the approved repository version: `PENDING OWNER VERIFICATION` until checked.
- [ ] Confirm database location, billing plan, quotas/alerts, audit/log retention and deletion protection where applicable: `PENDING OWNER VERIFICATION`.
- [x] Backup/export/point-in-time recovery service is not included in the current project scope; no schedule, retention, restore permissions or rehearsal is committed. See chapter 12 for the owner-confirmed scope statement.
- [ ] Determine whether Firebase Storage is operationally used beyond the retained SDK/rules; do not confuse it with Cloudinary: `PENDING OWNER VERIFICATION`.
- [ ] Confirm data retention, privacy requests and authorized operational repair process: `PENDING OWNER VERIFICATION`.

**Source facts:** [auth](../../src/firebase/auth.ts) uses refreshed trusted claims for UI admin state. [HTTP auth](../../server/payments/http.ts) verifies tokens/revocation and admin claims where required. [firestore.rules](../../firestore.rules) protect owner/admin client access and deny browser financial writes. [indexes](../../firestore.indexes.json) and [firebase.json](../../firebase.json) are declared source, not deployed proof. Admin SDK bypasses client rules. [Claim tooling](../../scripts/set-admin-claim.mjs) has a fallback project and must not be run without explicit target confirmation.

**Expected evidence:** Client retains account recovery/admin capability, intended developer access is verified, rules/index parity is recorded, and backup/recovery scope exclusion is recorded; technical account-access questions remain separate. **Safety:** Opening the admin website may migrate legacy orders through trusted paths; it is not a guaranteed passive inspection. Never use live customer records for training or emulator fixtures. Do not grant broad project ownership merely to resolve a browser permission error.

## 6. Razorpay

**Purpose:** Transfer merchant operational responsibility without exposing credentials or causing money movement. **Prerequisites:** Merchant owner/authorized finance participant and an approved secure review process.

### Checklist

- [ ] Client owns Razorpay (owner-confirmed); confirm legal merchant identity, mode-specific access, authorized finance staff and settlement responsibility: `PENDING OWNER VERIFICATION`.
- [ ] Confirm separate test/live credential custodians and provisioning/rotation process; record names/scopes, never keys: `PENDING OWNER VERIFICATION`.
- [ ] Confirm merchant capture configuration and its operational owner: `PENDING OWNER VERIFICATION`. The application observes capture and does not issue a capture request.
- [ ] Confirm the saved Checkout configuration referenced by server source is available in the intended merchant/mode, and who maintains it: `PENDING OWNER VERIFICATION`.
- [ ] Confirm webhook endpoint, subscribed events, secret custody, delivery status/retries and failure alerts: `PENDING OWNER VERIFICATION`.
- [ ] Confirm who approves cancellations, who enables refund execution, who confirms each refund and who reconciles pending/unknown/external refunds: `PENDING OWNER VERIFICATION`.
- [ ] Confirm dispute/chargeback, settlement reconciliation, support escalation, fees and financial record-retention responsibilities: `PENDING OWNER VERIFICATION`.
- [ ] Confirm staff understand provider processing versus actual bank credit; do not promise an unverified credit deadline.

**Source facts:** New checkout is Razorpay-only; [legacy COD creation](../../api/orders/create.ts) is disabled. [Provider](../../server/payments/provider.ts) handles order/refund transport and evidence reads, not a capture API. [Webhook](../../api/payments/webhook.ts) validates raw HMAC/replay identity and observes trusted evidence. [Refund settings](../../server/orders/refundSettings.ts) combine a code gate and persisted control. [Cancellation service](../../server/orders/cancellation.ts) separates approval from fresh, explicitly confirmed refund execution. [Scheduler](../../api/payments/reconcile.ts) does not initiate/retry refunds.

**Expected evidence:** Authorized merchant roles, current mode/capture/webhook configuration, named financial decision-makers and a safe reconciliation/escalation procedure. **Safety:** Do not execute a live payment/refund as an access test. A timeout/UNKNOWN response is not proof that no money moved. No member may bypass fresh review by changing approval timestamps or initiating a different provider refund blindly.

## 7. Cloudinary

**Purpose:** Ensure the client can retain, manage and pay for media independently. **Prerequisites:** Confirmed account owner and approved maintainer access.

### Checklist

- [ ] Client owns Cloudinary and pays recurring bills (owner-confirmed); confirm cloud identifier, user roles, plan, protected payment continuity, quotas and renewal/check date: `PENDING OWNER VERIFICATION`.
- [ ] Confirm server signer credential custody, restrictions and rotation process: `PENDING OWNER VERIFICATION`.
- [ ] Confirm upload/security/content restrictions and allowed transformations/delivery policy: `PENDING OWNER VERIFICATION`.
- [ ] Inventory application folder use and reference persistence; decide who reviews unused assets.
- [ ] Confirm ordinary media deletion/retention and portability policy: `PENDING OWNER VERIFICATION`. A backup/export/recovery service is not included in the current project scope; see chapter 12.
- [ ] Confirm ownership/licensing of stored product/banner/About assets and permission to use them in final screenshots: `PENDING OWNER VERIFICATION`.

**Source facts:** [Signer](../../api/cloudinary/sign.ts) authorizes admin targets in products/banners/about; [upload client](../../src/services/mediaUploadService.ts) uploads directly after obtaining a signature. [CMS repository](../../src/services/cmsRepository.ts) saves media URLs. A reference Remove/Archive operation is not evidence of deleting the Cloudinary file; no general asset-library cleanup workflow is supplied by the website. Firebase Storage rules do not secure Cloudinary assets.

**Expected evidence:** Client-controlled account and recovery, documented quotas/costs and an approved asset retention/export procedure. **Safety:** Do not delete shared assets or rotate signer credentials during a screenshot/access check. Inspect references and recovery first.

## 8. Domain GoDaddy and DNS

**Purpose:** Ensure website naming, routing and renewal survive developer replacement. **Prerequisites:** Client/registrant participation and authority over the actual registrar and DNS zone.

**GoDaddy ownership by the client is owner-confirmed (2026-11-05).** Account handover is complete. The legal registrant details, authoritative DNS host and nameservers remain `PENDING OWNER VERIFICATION`; domain registrar and DNS host may differ.

### Checklist

- [ ] GoDaddy/client ownership is confirmed; confirm registrant organization and permitted delegated roles without performing a login here: `PENDING OWNER VERIFICATION`.
- [ ] Client pays recurring bills (confirmed); confirm expiration date, auto-renew state, payment continuity, registrar lock and recovery-contact roles: `PENDING OWNER VERIFICATION`.
- [ ] Confirm authoritative nameservers/DNS host, zone permissions and change approval: `PENDING OWNER VERIFICATION`.
- [ ] Review the current apex/www mapping, Vercel domain verification, TLS/certificate management and redirect policy: `PENDING OWNER VERIFICATION`.
- [ ] Identify mail/MX, SPF/DKIM/DMARC and other business-critical DNS records before changing anything: `PENDING OWNER VERIFICATION`. Their presence is not established by this repository.
- [ ] Record a redacted current zone/change history and an approved DNS rollback process: `PENDING OWNER VERIFICATION`.

**Source facts:** [brand](../../src/config/brand.tsx), [SEO](../../src/config/seo.ts) and [index metadata](../../index.html) reference the intended public origin. They are not DNS or domain-ownership proof. Actual apex/www behavior must be checked separately.

**Expected evidence:** Owner can renew/recover domain and approve DNS changes; receiving maintainer has necessary scoped access. **Safety:** Do not change nameservers, move the domain or replace the whole zone to fix a website record without a separately reviewed plan. Website edits cannot safely stand in for registrar transfer instructions.

## 9. External scheduler

**Purpose:** Ensure payment recovery checks continue after handover. **Prerequisites:** Identification of the actual scheduler and approved inspection access.

### Checklist

- [ ] Identify provider/account/job owner; do not assume a provider from an old screenshot or report: `PENDING OWNER VERIFICATION`.
- [ ] Confirm target URL, HTTP method, bearer-secret delivery and environment isolation without exposing authorization content: `PENDING OWNER VERIFICATION`.
- [ ] Confirm cadence/timezone, retries/timeouts, concurrency behavior, disabled/enabled state and billing: `PENDING OWNER VERIFICATION`.
- [ ] Review recent successful/failed deliveries and who receives alerts: `PENDING OWNER VERIFICATION`.
- [ ] Define backlog/nextCheckAt monitoring and escalation if due work grows: `PENDING OWNER VERIFICATION`.
- [ ] Confirm who rotates CRON_SECRET and updates both sides without logging its value: `PENDING OWNER VERIFICATION`.

**Source facts:** [reconcile](../../api/payments/reconcile.ts) is a bearer-authenticated GET, processes at most five due attempts and updates financial/inventory/cart/queue state as appropriate. Source asks for at least once per minute, but [vercel.json](../../vercel.json) has no cron declaration. Configured cadence and sufficient capacity are not proven. Recovery observes provider capture/refund evidence; it does not automatically send refunds or capture authorized payments.

**Expected evidence:** Verified actual job/ownership/cadence, privacy-safe delivery history, alerts and continuity plan. **Safety:** Do not click Run now or visit the endpoint as a harmless GET test. Inspect existing job/log metadata first; any invocation has operational side effects and requires authorization.

## 10. Analytics and other integrations

### 10.1 Analytics and monitoring

No explicit Google Analytics, GTM or advertising-pixel installation was found in the inspected active `src/`, `api/`, `server/`, `index.html`, `package.json` and `vercel.json` text. That finding does not prove that a hosting dashboard, CDN, tag injection or another deployment has no analytics. Actual analytics/logging provider, property/container owner, consent policy, data retention, billing and maintainer access are `PENDING OWNER VERIFICATION`.

- [ ] Owner identifies all active analytics, error-monitoring, tag-manager, uptime and advertising accounts.
- [ ] Receiving maintainer verifies appropriate read/manage roles without copying tracking credentials or customer identifiers.
- [ ] Confirm collection/consent/retention policy and who approves changes.
- [ ] Record whether each integration is source-controlled, dashboard-managed or absent; never advertise a nonexistent report.

### 10.2 Other visible integrations and limits

| Integration | What source establishes | Handover question |
|---|---|---|
| WhatsApp / Google Maps | Public link generation and CMS contact URLs; not an automated WhatsApp messaging service | Public account/phone/link owner and continuity: PENDING OWNER VERIFICATION |
| Enquiry email replies | mailto link opens staff mail app; no website-sent reply guarantee | Staff mailbox/provider/retention/access: PENDING OWNER VERIFICATION |
| Firebase password reset | Reset request uses Firebase Auth | Authorized domains/email delivery/recovery ownership: PENDING OWNER VERIFICATION |
| Newsletter | Homepage states delivery is not configured | Whether future delivery is commissioned: PENDING OWNER VERIFICATION |
| Google Fonts and external images | References in index/auth/brand components | Network/privacy/asset rights review: PENDING OWNER VERIFICATION |
| Razorpay Checkout script | Hosted provider script loaded by payment client | Merchant/setup owner: PENDING OWNER VERIFICATION |
| Courier/tracking | Saved status/tracking display, not proof of a courier booking API | Carrier accounts and operational entry process: PENDING OWNER VERIFICATION |
| Other declared dependencies | Package presence alone is not a configured integration | Any separate AI/server/monitoring usage: PENDING OWNER VERIFICATION |

Sources: [enquiries](../../src/components/admin/CustomerEnquiriesPanel.tsx), [WhatsApp helper](../../src/utils/whatsapp.ts), [contact page](../../src/components/pages/ContactConciergePage.tsx), [Auth](../../src/firebase/auth.ts), [homepage](../../src/components/home/StorefrontHomePage.tsx), [index](../../index.html), [AuthPage](../../src/components/auth/AuthPage.tsx), [payment client](../../src/services/paymentClient.ts), [orders](../../src/components/admin/AdminOrders.tsx), [dependencies](../../package.json).

## 11. Environment provisioning

**Purpose:** Transfer responsibility for configuration without transferring secret values in the document. **Prerequisites:** Approved secure secret store and identified operators. The actual store, custodians and audit process are `PENDING OWNER VERIFICATION`.

| Configuration group | Proposed accountable role to assign | Verification evidence, never values |
|---|---|---|
| Browser Firebase names and Production/test pins | Firebase owner approves targets; receiving developer provisions build scope | Correct project/key pairing, scope and isolation checks |
| FIREBASE_ADMIN_PROJECT_ID / FIREBASE_ADMIN_CLIENT_EMAIL / FIREBASE_ADMIN_PRIVATE_KEY | Firebase/IAM owner controls identity/rotation; approved developer configures server secret scope | Authorized service identity/target, no browser exposure |
| RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET and live enablement | Merchant owner approves; authorized developer configures server | Intended mode, endpoint/event setup and secure custody |
| CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET | Media account owner approves; authorized developer configures signer | Correct account/signer scope and rotation ownership |
| CRON_SECRET | Scheduler/backend owners coordinate | Matching secure delivery, no query-string or log disclosure |
| NODE_OPTIONS / hosted runtime settings | Receiving developer with hosting owner approval | Compatible supported runtime; historical workaround need verified |
| GOOGLE_APPLICATION_CREDENTIALS | IAM owner and authorized claim-tool operator | Protected credential file outside repository; explicit project target |
| VERCEL / VERCEL_ENV and test/emulator controls | Platform/test maintainer | Correct injected scope and no Production emulator configuration |

All actual role assignments and secret-store locations are `PENDING OWNER VERIFICATION`. Complete the full name/requiredness/sensitivity reference in [Technical Architecture chapter 11](TECHNICAL-ARCHITECTURE.md#11-environment-reference), not by adding values here. [Environment validation](../../server/payments/environment.ts) and [Vite merge behavior](../../vite.config.ts) are the authority for isolation checks.

### Provisioning acceptance

1. Identify each variable's intended browser/build/server/test scope and authorized custodian.
2. Have the owner approve test/Production targets and mode; isolate test keys/projects.
3. Provision through the approved secret channel/environment store, separately from manuals.
4. Verify presence/scope/target comparisons privately. Do not print environment contents.
5. Validate a non-Production build/API environment through the developer guide; confirm what was tested.
6. Record who updates both ends of webhook/scheduler credentials and who can recover access.
7. Rotate/revoke outgoing access under chapter 13 after acceptance, not before the replacement works.

**Safety:** VITE-prefixed values enter browser bundles. Never create VITE variants of private service credentials. A matching project-name string is not proof of valid IAM, and an `.env.example` file is not working configuration. Code-only refund permission is not effective Production refund enablement.

## 12. Backup recovery and continuity

> Not included in the current project scope. The client has not requested or agreed to a backup and recovery service. This can be considered separately if required in the future.

This owner-confirmed scope clarification supersedes the earlier undecided responsibility wording. No backup/recovery service, schedule, retention commitment, recovery target or restore rehearsal is included in the current project deliverables. Pavan's maintenance and technical-support responsibility does not include such a service by implication. This statement does not claim that provider backup features are absent, enabled or tested, and does not remove ordinary service-account access/security or code-rollback questions from the handover.

### 12.1 Backup responsibility register

The following is a future discussion register, not outstanding work required under the current project scope. Decide coverage, responsibilities, tools and terms only if a separate service is requested and agreed.

| Asset | Topics for a separately agreed future service | Current project status |
|---|---|---|
| Firestore canonical/legacy records and trusted ledgers | Backup/PITR/export, coverage, schedule, retention, protected destination and restoration roles | Not included in the current project scope |
| Firebase Auth and access roles | Supported identity export/restoration and secure custody | Not included in the current project scope |
| Cloudinary media | Backup/export, image URLs/references, rights and retention | Not included in the current project scope |
| Git source and documentation | Additional archive/mirror and restoration process | Not included in the current project scope |
| Vercel deployed artifact/configuration | Backup-service coverage and configuration restoration; ordinary code rollback remains a separate technical topic | Not included in the current project scope |
| DNS/domain | Backup-service zone/history coverage and restoration; ordinary registrar access remains a separate handover topic | Not included in the current project scope |
| Merchant payment/refund evidence | Recovery-service evidence retention/reconciliation; existing financial safeguards remain applicable | Not included in the current project scope |
| Scheduler and monitoring | Backup-service job/configuration restoration and alert routing | Not included in the current project scope |

Any future service would need separately agreed acceptable data loss (RPO), downtime (RTO), test frequency, restore permissions and approver. None is committed here. An orders CSV is a filtered reporting export, not a complete backup. An expiresAt field does not prove an enabled TTL policy. Sources: [CSV export](../../src/utils/orderReporting.ts), [trusted records](../../server/payments/service.ts), [indexes](../../firestore.indexes.json).

### 12.2 Proposed recovery rehearsal

**Future reference only - outside current project scope.** The procedure below would apply only if a backup and recovery service is separately requested and agreed. It is not a current deliverable or authorization to act. **Prerequisites:** Separate scope approval, actual backup tools/permissions, isolated destination and no connection to LIVE financial jobs.

1. Inventory the actual backup scope and the intended restore point; document missing assets.
2. Restore to an isolated environment using the verified provider-specific procedure. Exact tool/console steps remain `PENDING OWNER VERIFICATION` until the real service setup is known.
3. Check record counts/schema/rules and media references using approved synthetic or anonymized data.
4. Reconcile any provider payments/refunds occurring after the restore point before considering a cutover. Database rollback cannot undo money already moved.
5. Test application compatibility and access controls without invoking LIVE financial operations.
6. Record restoration time, evidence, failures, responsible operator and owner decision.
7. Authorize a Production cutover only through a separate reviewed recovery plan.

**Expected evidence:** A dated isolated rehearsal or an explicit unresolved gap. **Common mistake:** Calling a backup successful without testing restoration. **Safety:** Do not delete checkout fingerprints, event/reservation ledgers or refund evidence to make an older snapshot appear consistent.

### 12.3 Incident and emergency controls

Identify incident commander, developer responder, finance approver and after-hours contacts: `PENDING OWNER VERIFICATION`. Use the [developer incident procedure](DEVELOPER-OPERATIONS.md#9-rollback-recovery-and-incident-handling).

Refund OFF prevents new initiation but cannot recall accepted provider requests. Broad payment-environment changes can also block recovery handlers, so assess impact before using them as an emergency stop. Preserve logs and evidence privately. A code rollback is not a financial reversal or a data-repair procedure. Sources: [refund UI policy](../../src/components/admin/AdminRefundSettings.tsx), [environment gates](../../server/payments/environment.ts), [refund service](../../server/orders/cancellation.ts).

## 13. Access transfer and revocation

**Purpose:** Move maintenance responsibility without locking the client out. **Prerequisites:** Agreed scope, verified identities and owner approval.

### Before granting access

- [ ] Owner confirms services, environments, responsibilities and what is excluded.
- [ ] Receiving developer's identity and required role are confirmed.
- [ ] Client has independent owner/recovery access, not just shared outgoing-developer credentials.
- [ ] Secure credential-transfer mechanism and handling/retention policy are approved.
- [ ] No passwords, keys, tokens or recovery codes are attached to the manuals.

### During transfer

- [ ] Invite the receiving developer using the service's approved role/delegation process.
- [ ] Verify accepted access to the correct account/environment and record evidence/date.
- [ ] Transfer repository/configuration knowledge, deployed/rollback release references and open risks.
- [ ] Validate the isolated developer setup and explicitly record untested hosted features.
- [ ] Confirm billing/renewal alerts, scheduler/monitoring alerts and recovery contacts reach client-approved people.
- [ ] Explain payment/refund authority and staff decision boundaries; no live financial access test.

### After acceptance

- [ ] Obtain client/receiving maintainer sign-off before removing essential outgoing access.
- [ ] Revoke outgoing user roles, tokens, SSH/deploy keys and automation access as appropriate under a reviewed inventory.
- [ ] Rotate credentials known to outgoing personnel using provider-approved procedures, coordinating verifier/sender sides.
- [ ] Verify continuity of deployments, media signing, webhook verification and scheduler credentials without live transactions.
- [ ] Confirm the client still controls domain renewal, account recovery and financial access.
- [ ] Record revocation/rotation completion dates and any temporary exception expiry.

Exact provider role names, rotation order and revocation operator are `PENDING OWNER VERIFICATION`. Do not invent an approved service console workflow. Do not remove the only owner, disable a running integration blindly or store replacement secrets in a checklist.

## 14. Acceptance and sign-off

The owner has confirmed completed account handover and acceptance of the deployed website. These statements are recorded, not inferred from document generation. Unchecked technical/recovery criteria remain unverified; no signed document/version acceptance is invented.

### Acceptance criteria

- [ ] Source and documentation baseline approved; deployed SHA identified separately.
- [ ] Receiving developer can understand the route/data/API/financial boundaries and run the documented isolated setup.
- [ ] Client retains service ownership/recovery and responsible billing/renewal contacts.
- [ ] Account-role evidence and environment provisioning responsibility verified.
- [ ] Current refund authority, merchant capture configuration, webhook/scheduler responsibilities confirmed.
- [x] Backup and recovery service is expressly not included in the current project scope; the client has not requested or agreed to it. Future consideration requires a separate request/agreement; no restore rehearsal is claimed.
- [ ] Missing admin controls are understood: no coupon management screen, read-only Customers list and no tracking entry in the current Orders UI.
- [x] All 16 screenshots are owner-verified as actual Production captures; representative images are inserted in Admin v1.2. Retain six privacy redactions; specific capture metadata/asset rights remain unconfirmed.
- [ ] Open gaps/exclusions and remediation owners/dates are recorded.
- [ ] Outgoing access removal/credential rotation has an approved staged plan.
- [ ] Final publication and operator walkthrough are separately approved; no claim that the current drafts are certified Production manuals.

### Sign-off record

| Field | To be completed |
|---|---|
| Client legal/project owner and approving representative | Client ownership confirmed; legal name/representative PENDING OWNER VERIFICATION |
| Outgoing maintainer / scope of responsibility | PENDING OWNER VERIFICATION |
| Receiving maintainer / accepted responsibilities | Pavan: future maintenance and technical support (owner-confirmed); support terms and signed acceptance PENDING OWNER VERIFICATION |
| Approved source and deployed release references | PENDING OWNER VERIFICATION |
| Documents and asset versions accepted | PENDING OWNER VERIFICATION |
| Hosted verification / recovery evidence references | PENDING OWNER VERIFICATION |
| Open risks, exclusions and remediation deadlines | Backup and recovery responsibility: Not included in the current project scope; other assignments/deadlines PENDING OWNER VERIFICATION |
| Effective transfer date / support transition period | Account handover complete (owner-confirmed); original effective date/support transition period PENDING OWNER VERIFICATION |
| Client approval and date | Client has accepted the deployed website; statement recorded 2026-11-05. Original acceptance date and signed record PENDING OWNER VERIFICATION |
| Receiving maintainer acceptance and date | PENDING OWNER VERIFICATION |
| Outgoing access revocation approval/completion | PENDING OWNER VERIFICATION |

Keep signed acceptance and confidential account evidence in the owner's approved access-controlled location. The storage location itself is `PENDING OWNER VERIFICATION`. Do not commit signed personal/confidential evidence automatically into a shared repository.

## 15. Evidence and publication requirements

This checklist is consistent with current Razorpay-only checkout, historical COD compatibility, trusted admin claims, separate cancellation/refund execution, no capture API in source and observation-only refund recovery. Client ownership of the six named services is now owner-confirmed. It does not assert unprovided Production configuration, effective refund enablement or tested recovery readiness.

Evidence references include the [technical API/environment/schema reference](TECHNICAL-ARCHITECTURE.md), [developer operations/recovery guide](DEVELOPER-OPERATIONS.md), [source-linked admin procedures](ADMIN-USER-GUIDE.md) and [documentation plan](../planning/DOCUMENTATION-PLAN.md). Local Markdown links, credential patterns, control labels and existing-file preservation are validated before delivery; external service availability and credentials are not tested.

Final publishing should follow owner review of pending facts, screenshot approval/anonymization, a source/version refresh, rendered-diagram review, accessible navigation and PDF page-by-page QA. Client GoDaddy/service ownership and recurring bill responsibility are confirmed. Analytics configuration, subscription details and technical settings remain pending; backup/recovery responsibility is Not included in the current project scope. The synchronized version 1.3 PDF includes these owner confirmations and preserves unverified technical items. No service transfer, Production mutation or live financial operation is performed by publication.
