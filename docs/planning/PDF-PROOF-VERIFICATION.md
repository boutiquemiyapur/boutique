# PDF proof verification

Date: 2026-11-04 (Asia/Calcutta). Proof version 0.1, source baseline 7a8109d. This report verifies publishing output, not Production operation.

## Artifact and toolchain

- Output: [three-page PDF](../releases/PDF-PROOF-SAMPLE.pdf).
- Editable sources: [HTML](PDF-PROOF-SAMPLE.html), [CSS](PDF-PROOF-SAMPLE.css).
- Reproduction/automated checks: [build-pdf-proof.py](build-pdf-proof.py), run from repository root. It refuses to overwrite an existing PDF. Preserve an approved release before generating another version.
- Export: installed Chrome driven by existing Python Playwright 1.61.0; print media, A4, background graphics, tagged PDF and outline options. No external fonts, images or service calls. HTTP(S) requests blocked during export.
- Actual PDF QA: pypdfium2 5.14.0 in ignored node_modules/.cache/pdf-proof-tools; official PyPI Windows wheel downloaded and SHA256 checked against package metadata after pip resolution attempts failed. No application manifest/lockfile or global package installation changed. The QA dependency is not an application dependency.
- Rendered QA pages/text/JSON kept in ignored node_modules/.cache/pdf-proof-qa, not release assets.

## Results

| Check | Result |
|---|---|
| Page count from exported PDF | Exactly 3 |
| Page size | Approximately 595 x 842 pt, A4 on every page |
| Cover | Project, version, date, commit, stack and verification scope present |
| Contents and architecture | Linked contents plus vector SVG diagram present |
| Technical table | Five source-derived interfaces, readable columns and wrapped paths |
| Header/footer/page numbers | Present on all pages, 1 / 3 through 3 / 3 |
| Horizontal overflow/clipped HTML table text | None detected |
| Content/footer collision | None; content remains above footer on all pages |
| Internal PDF links | 5 valid destination annotations, all within the three-page document |
| External PDF link | Repository URL annotation correct; target not fetched, access/ownership not verified |
| Visual inspection | All three final exported PDF pages rendered with PDFium and visually inspected |
| Defect corrected | First-pass diagram Provider API label was partly covered; moved label and regenerated/reinspected every page |
| Final clipping/overlap | None observed in final page renders |
| Margins/typography | Consistent 20 mm side margins; repeated headers/footers; readable table and diagram |
| Credentials/customer data | No real customer data; credential-pattern screening passed for new source and extracted PDF text |
| Source links in planning documents | All 472 local links resolved at verification time |
| Existing documentation | Pre-task file hashes unchanged |
| Application source | Tracked Git diff empty |

PDF bytes: 130513. SHA256: `d375b19590ec82aa76d1aae9e73f0b2e28735943db46667a698added935bf9a4`. This is a public artifact integrity digest, not a credential digest.

## Review limits

- PDF annotation destinations and URI encoding were checked; external GitHub availability/authentication and behavior across every PDF viewer were not exercised.
- No claim of PDF/UA, PDF/A or complete accessibility conformance. Tagging is enabled but not a certification.
- No website screenshots are included in this proof. Final manuals need current, anonymized and environment-labelled captures after owner approval.
- No application build/tests/emulator suites were rerun for this documentation-only phase. Existing test files are evidence of available coverage, not new passing results.
- No Production endpoint, dashboard, payment, refund or migration was invoked.
- Detailed field schemas, error contracts and owner-specific procedures remain final-authoring work, not contents of this three-page proof.

## Next phase

Obtain owner approval of this style and table of contents, resolve ownership/hosting/scheduler/recovery questions, then draft the technical/developer documents with source evidence and isolated test validation. Prepare illustrated admin and service-access volumes after procedures and safe capture arrangements are approved. No final manuals have been generated.
