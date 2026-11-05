# AB Collections documentation release

Latest PDF synchronization: 5 November 2026 (Asia/Calcutta). The Admin User Guide PDF is **version 1.3** and Service Access & Ownership Handover PDF is **version 1.3**, both owner-confirmed editions; Ownership v1.3 also clarifies the excluded backup/recovery service scope. Technical Architecture and Developer Operations remain **version 1.1**, based on application commit `7a8109d87088707539eb3c2ba3bff48bfbe985b9` on `main`. This is an application source baseline, not proof of the deployed Production version. No documentation commit or deployment was created.

## Current ownership and documentation status - 5 November 2026

Owner-confirmed: the client owns **GoDaddy, GitHub, Vercel, Firebase, Cloudinary and Razorpay**, pays recurring service bills and exclusively controls store admin access. **Account handover is complete; the client has accepted the deployed website.** All sixteen screenshots are owner-verified as actual Production-environment captures. **Pavan is responsible for future maintenance and technical support. Backup and recovery service: Not included in the current project scope. The client has not requested or agreed to a backup and recovery service. This can be considered separately if required in the future.** Evidence: the current owner instruction, recorded 2026-11-05; see [ten confirmed answers](../../planning/publishing/OWNER-VERIFICATION-CHECKLIST.md#owner-confirmed-facts).

These are owner-attested facts, not new hosted inspections, credential access, permission grants or recovery tests. Unspecified configuration, exact capture metadata/deployed SHA, licensing, maintenance terms and technical evidence remain open. The original account-transfer/acceptance dates and legal account identities were not supplied.

**PDF synchronization complete:** Admin Markdown/PDF are both v1.3; Ownership Markdown/PDF are both v1.3. Technical/Developer manuals and PDFs remain unchanged v1.1. The synchronized files preserve owner-attested facts and open technical warnings, with backup/recovery service expressly excluded from the current project scope in Ownership v1.3. Their updated source/PDF hashes, page counts, links and visual QA are recorded in the release manifest and [Ownership v1.3 QA record](OWNERSHIP-v1.3-QA.json). Older QA sections and prior generated HTML are historical records, not the current source/PDF status.


## Four-volume package

| Document | Intended audience | Pages | Editable source |
|---|---|---:|---|
| [Technical Architecture & Reference](<AB Collections — Technical Architecture & Reference.pdf>) | Incoming developer, architect, maintainer | 44 | [Markdown](../../source/TECHNICAL-ARCHITECTURE.md) |
| [Developer Setup & Operations](<AB Collections — Developer Setup & Operations.pdf>) | Developer and operational maintainer | 28 | [Markdown](../../source/DEVELOPER-OPERATIONS.md) |
| [Admin User Guide](<AB Collections — Admin User Guide.pdf>) | Website owner and authorized administrators | 47 | [Markdown](../../source/ADMIN-USER-GUIDE.md) |
| [Service Access & Ownership Handover](<AB Collections — Service Access & Ownership Handover.pdf>) | Client owner and receiving maintainer | 23 | [Markdown](../../source/SERVICE-OWNERSHIP-HANDOVER.md) |

Total: **142 pages** (44 technical, 28 developer, 47 admin, 23 ownership). Each volume includes a cover, linked contents, document control, headers, footers and page numbers. Read the architecture volume for contracts, the operations volume for developer procedures, the admin volume for implemented UI controls, and the ownership volume for responsibilities and acceptance.

## Reading and distribution

Keep the four PDFs together with their exact filenames for companion links. Same-volume links navigate within the PDF. Companion links use relative PDF filenames and page fragments. Source references point to repository-relative files, not a particular developer's computer. Provide the necessary source/documentation files when those source links are needed, excluding the private raw screenshots in `docs/screenshots/admin/`. Only `published-v1.2/` contains the reviewed publication images. A PDF viewer may prompt for, restrict or ignore local-file links or cross-document page fragments; the printed source references and Markdown remain available.

Body pages are A4 portrait. The technical/developer volumes include A3 and A2 technical foldouts to retain readable vector diagrams; use zoom for screen reading. Print foldouts at their native size where possible. Fitting them onto A4 reduces labels. The Admin v1.3 volume has 31 A4 portrait text pages and 16 A3 landscape screenshot pages; the ownership volume remains entirely A4. Use PDF zoom or native-size printing for screenshot labels; shrinking landscape pages onto A4 reduces readability. Copy executable commands from the editable Markdown rather than relying on line wrapping when copying PDF text.

## Editable assets and publishing evidence

- [Twelve Mermaid diagram sources](../../diagrams/), plus [vector SVG and high-resolution PNG renders](../../diagrams/rendered/).
- [HTML, CSS, pagination and publishing scripts](../../planning/publishing/).
- [Detailed QA report](QA-REPORT.md), including source checks, tests, page review, link scope and limitations.
- [Integrity and QA manifest](RELEASE-MANIFEST.json), containing PDF/source hashes, page sizes and verification counts.

The original Phase 1 audit, plan and three-page proof are preserved. Four Markdown publication notes were updated to edition 1.1; payment/refund sequence syntax was corrected without changing workflow meaning. Application files, package manifests, lockfile, configuration and pre-existing staging state were preserved.

## Outstanding owner confirmations

The original checklist inventories 149 pending-label occurrences plus two Admin v1.2 additions. These are historical source-occurrence counts, not a current count of unanswered facts. [OWNER-VERIFICATION-CHECKLIST.md](../../planning/publishing/OWNER-VERIFICATION-CHECKLIST.md) now records confirmed answers, partial answers and remaining action items without blanket-closing compound questions.

Still unresolved: authoritative DNS host/records, expiry/renewal settings, detailed developer/IAM roles, Vercel runtime/plan/scopes and deployed SHA/rollback, Firebase rules/index parity and isolation, merchant capture/webhook/refund configuration and finance operators, Cloudinary restrictions/licensing, scheduler provider/cadence/monitoring, analytics/privacy/retention policies, original transfer/sign-off metadata and detailed maintenance/support terms. Backup and recovery service is **not included in the current project scope**. The client has not requested or agreed to it; it can be considered separately in the future. No backup tooling, retention, RPO/RTO or restore rehearsal is committed by this handover. No ownership of an unmentioned scheduler/analytics account is inferred.

The sixteen representative screenshots are complete and owner-verified as actual Production captures; six privacy redactions remain mandatory. Exact capture date/operator/URL, viewport/DPR, deployed SHA and asset rights remain unconfirmed. Hosted configuration tests, an operator walkthrough and clean-machine onboarding were not performed by this update. Client acceptance of the deployed website and completed account handover remain recorded despite those technical gaps.

No credentials, Production changes, live payments/refunds, commit, push or deployment were involved.

## Historical Admin v1.2 publishing record (superseded by v1.3)

Only the Admin Markdown and PDF were revised. Its stable PDF filename preserves incoming companion links; cover, footers and metadata identify version 1.2. All 47 pages were rendered and visually reviewed, and all sixteen embedded images were verified against the safe publication pixels. See the current addendum in [QA-REPORT.md](QA-REPORT.md) and [Admin integrity record](ADMIN-v1.2-QA.json).

Rebuild only this volume with `python docs/planning/publishing/publish-admin-v1.2.py` after provisioning the existing Phase 4 publishing dependencies. The script exports to the ignored review cache; it does not promote an unreviewed PDF or rebuild the other volumes. The screenshot preparation script records the exact masks; `--images-only` rebuilds derivatives without editing Markdown. Original captures must remain outside distributed packages.

## Historical two-volume publishing workflow (Ownership v1.2 superseded)

Use `python docs/planning/publishing/publish-owner-admin-sync.py` to export and validate only Admin v1.3 and Ownership v1.2 into the ignored review cache. It uses the existing boutique styles and sixteen unchanged safe publication images. Render/inspect every page before any promotion; `finalize-owner-admin-sync.py` is the post-review promotion/record step. The other two volumes are excluded from this workflow. Use the existing provisioned Chromium/marked/PDFium/pypdf dependencies; no new application dependency was introduced.

Historical two-volume QA: all 70 regenerated pages rendered and visually reviewed, 950 source blocks complete, 52 same-volume links plus 184 URI annotations checked, all sixteen embedded screenshots pixel-identical to their safe originals, and targeted credential screening passed. The public repository link responded HTTP 200 without authentication; this is link availability, not a new account-ownership audit. Preserve companion filenames and distribute source files for repository-relative links. PDF viewer security can restrict local-file navigation; A3 screenshot pages need native-size printing or zoom.

## Current Ownership-only v1.3 scope update

Not included in the current project scope. The client has not requested or agreed to a backup and recovery service. This can be considered separately if required in the future.

This owner instruction supersedes the earlier undecided wording. Only the Ownership PDF was regenerated, retaining the existing boutique design and 23 A4 pages. Admin v1.3, Technical v1.1 and Developer v1.1 PDFs and Markdown are unchanged. In particular, the preserved Admin v1.3 PDF retains its earlier backup wording; use Ownership v1.3 and this release note for the current service scope. Historical QA records retain the statements that applied when they were produced.

The owner checklist retains all 151 question IDs: 7 CONFIRMED, 35 PARTIALLY CONFIRMED, 100 ACTION REQUIRED and 9 OUT OF SCOPE. Backup-only exclusions do not close unrelated account-security, legal-retention, financial-control or ordinary code-rollback questions.

Re-export only this volume with `python docs/planning/publishing/publish-ownership-scope-v1.3.py` using the existing local publishing dependencies. This writes to the ignored `node_modules/.cache/ownership-scope-v1.3/` review cache. Inspect every rendered page before running the corresponding `finalize-ownership-scope-v1.3.py` promotion script. The one-time `--prepare` option is for the original source migration only; do not rerun it on the completed v1.3 source.

All 23 pages rendered and were visually inspected. All 385 source blocks, 17 same-volume destinations and 72 URI annotations passed the applicable completeness/path/destination checks; targeted credential screening passed. External network availability was not rechecked in this scope-only update. See [current QA](QA-REPORT.md) and [Ownership v1.3 integrity record](OWNERSHIP-v1.3-QA.json). PDF viewers may restrict local-file links; source-linked files must accompany the release when needed. No restore, hosted configuration check or Production operation is claimed.
