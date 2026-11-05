# GitHub documentation publication review

Date: 5 November 2026, Asia/Calcutta. Application source baseline remains `7a8109d87088707539eb3c2ba3bff48bfbe985b9`. This record covers documentation publication; it does not regenerate or re-certify the application.

## Reviewed package

| Item | Result |
|---|---|
| Four final PDFs | Manifest SHA256 values match; all open, extract text and render successfully; 142 pages total |
| Editions | Technical 1.1 / Developer 1.1 / Admin 1.3 / Ownership 1.3 |
| Ownership scope | Exact excluded-service statement present; earlier undecided wording absent from Ownership v1.3 |
| Editable manuals | All four included; current source hashes match the release manifest |
| Diagrams | Twelve Mermaid sources plus SVG and PNG renders included; source hashes match |
| Screenshots | Sixteen approved publication derivatives included; file hashes match the image manifest; six irreversible redactions retained |
| PDF navigation | 541 URI annotations checked; local file targets exist and companion page ranges are valid |
| Markdown paths | 1,366 existing local targets checked across staged Markdown before adding this report; no missing local targets |
| Secrets | Targeted credential-pattern screening of staged text and final PDF text passed; no secret values recorded |
| Staged bytes | Exact match with reviewed local file bytes; documentation-local attributes preserve evidence hashes across OS newline settings |
| Application | No staged files outside `docs/`; no application working-tree diff |

## Deliberate exclusions and limitations

All sixteen raw screenshot originals remain local and ignored, including six privacy-sensitive captures. Only `docs/screenshots/admin/published-v1.2/` is distributed. Historical records can reference private raw inputs that are intentionally unavailable in a fresh checkout. Python bytecode/caches, local publishing dependencies, environment files and credentials are excluded. No original screenshot was deleted or overwritten.

PDFs are byte-identical to the previously page-reviewed releases; this check reopens and renders every page without replacing prior visual review. Public URL availability and hosted permissions were not rechecked. The preserved Admin v1.3 PDF contains earlier backup wording; Ownership v1.3 and release README govern the current service scope. Pending owner labels and earlier QA history remain intact. Markdown hard-break spaces in the historical source audit are preserved intentionally rather than changing reviewed evidence for a whitespace-only check.

No service setting, Production data, financial operation, application code or PDF was changed for publication. The owner was informed that a push can trigger the existing Vercel Git integration and replied to proceed. Publication does not manually deploy or alter that integration; any automatic build is distinct from GitHub push success.

Commit subject: `docs: publish AB Collections documentation package`. The resulting commit ID and push result are reported separately after Git completes; no self-referential commit hash is invented here.
