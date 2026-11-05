# Local documentation publishing sources

This directory contains the editable HTML/CSS publishing implementation and four generated HTML snapshots. The authoritative prose remains in `docs/source/`; edit it there, then regenerate the HTML. Diagram sources remain in `docs/diagrams/`.

The pipeline runs locally in installed headless Chrome through Python Playwright. It renders Mermaid, paginates Markdown with marked, exports Chromium PDFs, rewrites portable file links with pypdf and renders every PDF page with PDFium. HTTP(S) requests are blocked during rendering/export. No application module or website is loaded.

## Verified toolchain

- Python 3.14 and existing Python Playwright 1.61.0.
- Installed Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`; adapt the explicit executable path on another machine.
- Mermaid 10.9.3 and marked 12.0.2 browser bundles, isolated in `node_modules/.cache/phase4-publishing/`.
- pypdf 6.1.1 in `node_modules/.cache/phase4-publishing/tools/`.
- Existing pypdfium2 5.14.0 in `node_modules/.cache/pdf-proof-tools/`, plus Pillow for page images/contact sheets.
- Python requests for the optional read-only repository-link availability check.

Exact downloaded bundle URLs and SHA256 digests are recorded in [TOOLCHAIN.json](TOOLCHAIN.json). No application dependency or lockfile was changed. The ignored tool cache is local and may be removed by `npm ci`; it is not a portable installation. On a new machine, provision these pinned publishing tools separately from application dependencies and verify their hashes. Clean-machine reproduction has not been rehearsed.

## Commands

Run from the repository root after provisioning the publishing tools:

```powershell
python docs/planning/publishing/publish.py diagrams
python docs/planning/publishing/publish.py export
python docs/planning/publishing/publish.py qa
python docs/planning/publishing/validate-sources.py
```

`diagrams` regenerates SVG and 2x PNG renders from all twelve Mermaid sources. Quoted labels receive presentation-only line wrapping; the system context is laid out top-down for print. The graph relationships are unchanged. `export` regenerates the four HTML snapshots and writes candidate PDFs into the ignored cache. `qa` opens those candidates, checks text/links/warnings/page numbers, and renders all pages and contact sheets. `validate-sources` checks the four manuals plus the audit/plan and the original Phase 4 preservation snapshot; it also makes an unauthenticated HEAD request to the repository URL. It requires that audit baseline cache and is intended for this release, not an arbitrary new checkout.

These commands overwrite generated candidates/renders, **not approved files in `docs/releases/final/`**. Future releases need a new preservation baseline and a new versioned release destination. Review source changes, link reports, all final page renders and secrets before promoting candidates. Do not overwrite an accepted release silently.

The page layout deliberately prevents table rows splitting; headers repeat in continued tables. A3/A2 diagram foldouts prevent labels from being reduced to fit an A4 body page. The script retains vector SVG in the PDF, while PNGs support review. Geometry and text checks complement visual review; neither replaces it.
