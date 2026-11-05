# AB Collections documentation package

Start with the [final release README](releases/final/README.md) for the four published PDFs, audiences, versions and current scope. Editable manuals are in [source/](source/); twelve editable Mermaid diagrams and reviewed SVG/PNG renders are in [diagrams/](diagrams/).

Current editions: Technical Architecture 1.1, Developer Operations 1.1, Admin User Guide 1.3, Service Access & Ownership Handover 1.3. The Ownership v1.3 scope statement supersedes earlier undecided backup-service wording retained in historical documents and the unchanged Admin PDF.

## Included evidence

- [Release manifest](releases/final/RELEASE-MANIFEST.json) and [QA report](releases/final/QA-REPORT.md).
- [Owner verification checklist](planning/publishing/OWNER-VERIFICATION-CHECKLIST.md), screenshot collection/verification records and publication-image manifest in [publishing/](planning/publishing/).
- Exactly sixteen reviewed publication screenshots in `screenshots/admin/published-v1.2/`, including six irreversible privacy redactions.
- Original audits, plans, PDF proof and versioned publishing implementation, retained as historical evidence rather than current operating instructions.

## Privacy and reproduction

Raw screenshots in `screenshots/admin/` are private local inputs and deliberately excluded from Git. Historical audit/checklist links to these originals are evidence inventory references, not distributed assets. Use only the reviewed publication derivatives for distribution. Never restore a raw screenshot from a private local archive into the public package merely to resolve an historical link.

Publishing caches, downloaded tool bundles, Python caches, secrets and environment files are excluded. See [publishing toolchain and limitations](planning/publishing/README.md). Rebuilding the redacted images requires separately authorized access to the private originals; normal reading and PDF distribution do not. Existing published files and historical hashes are preserved.

Run `python docs/planning/publishing/check-publication-integrity.py` from the repository root with the existing isolated publishing tools provisioned to verify the release and staged documentation. This is an offline, read-only check. It does not contact financial services, invoke the application, regenerate PDFs or deploy anything.
