"""Promote the visually reviewed Ownership-only v1.3 export and record QA."""
import collections
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT/'node_modules/.cache/ownership-scope-v1.3'
RELEASE = ROOT/'docs/releases/final'
STATEMENT = 'Not included in the current project scope. The client has not requested or agreed to a backup and recovery service. This can be considered separately if required in the future.'
KEY = 'SERVICE-OWNERSHIP-HANDOVER'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def write(p, value): p.write_text(json.dumps(value, indent=2)+'\n', encoding='utf-8')

baseline = json.loads((CACHE/'baseline.json').read_text())
q = json.loads((CACHE/'pdf-qa.json').read_text())[0]
assert q['pages'] == 23 and q['blocks_not_contiguous'] == 0
pdf = RELEASE/q['filename']
assert sha(CACHE/q['filename']) == q['sha256']
shutil.copy2(pdf, CACHE/'previous-release.pdf')
shutil.copy2(CACHE/q['filename'], pdf)

readme = RELEASE/'README.md'
t = readme.read_text(encoding='utf-8')
t = t.replace('Handover PDF is **version 1.2**', 'Handover PDF is **version 1.3**')
t = t.replace('both owner-confirmed editions.', 'both owner-confirmed editions; Ownership v1.3 also clarifies the excluded backup/recovery service scope.')
t = t.replace('Backup and recovery responsibility: Not yet decided.', 'Backup and recovery service: '+STATEMENT)
t = t.replace('Ownership Markdown/PDF are both v1.2.', 'Ownership Markdown/PDF are both v1.3.')
t = t.replace('including backup/recovery responsibility **Not yet decided**.', 'with backup/recovery service expressly excluded from the current project scope in Ownership v1.3.')
t = t.replace('[synchronization QA record](OWNER-ADMIN-PDF-SYNC-QA.json)', '[Ownership v1.3 QA record](OWNERSHIP-v1.3-QA.json)')
t = t.replace('The Admin v1.2 volume has 31 A4', 'The Admin v1.3 volume has 31 A4')
t = t.replace('Backup and recovery responsibility is explicitly **Not yet decided**; tooling, retention, RPO/RTO and a restore rehearsal are not established.', 'Backup and recovery service is **not included in the current project scope**. The client has not requested or agreed to it; it can be considered separately in the future. No backup tooling, retention, RPO/RTO or restore rehearsal is committed by this handover.')
t = t.replace('## Current two-volume publishing workflow', '## Historical two-volume publishing workflow (Ownership v1.2 superseded)')
t = t.replace('Current QA: all 70 regenerated pages', 'Historical two-volume QA: all 70 regenerated pages')
t += '''
## Current Ownership-only v1.3 scope update

'''+STATEMENT+'''

This owner instruction supersedes the earlier undecided wording. Only the Ownership PDF was regenerated, retaining the existing boutique design and 23 A4 pages. Admin v1.3, Technical v1.1 and Developer v1.1 PDFs and Markdown are unchanged. In particular, the preserved Admin v1.3 PDF retains its earlier backup wording; use Ownership v1.3 and this release note for the current service scope. Historical QA records retain the statements that applied when they were produced.

The owner checklist retains all 151 question IDs: 7 CONFIRMED, 35 PARTIALLY CONFIRMED, 100 ACTION REQUIRED and 9 OUT OF SCOPE. Backup-only exclusions do not close unrelated account-security, legal-retention, financial-control or ordinary code-rollback questions.

Re-export only this volume with `python docs/planning/publishing/publish-ownership-scope-v1.3.py` using the existing local publishing dependencies. This writes to the ignored `node_modules/.cache/ownership-scope-v1.3/` review cache. Inspect every rendered page before running the corresponding `finalize-ownership-scope-v1.3.py` promotion script. The one-time `--prepare` option is for the original source migration only; do not rerun it on the completed v1.3 source.

All 23 pages rendered and were visually inspected. All 385 source blocks, 17 same-volume destinations and 72 URI annotations passed the applicable completeness/path/destination checks; targeted credential screening passed. External network availability was not rechecked in this scope-only update. See [current QA](QA-REPORT.md) and [Ownership v1.3 integrity record](OWNERSHIP-v1.3-QA.json). PDF viewers may restrict local-file links; source-linked files must accompany the release when needed. No restore, hosted configuration check or Production operation is claimed.
'''
readme.write_text(t,encoding='utf-8')

qa = RELEASE/'QA-REPORT.md'
old = qa.read_text(encoding='utf-8')
qa.write_text('''# Ownership v1.3 scope clarification QA - current release

Date: 5 November 2026, Asia/Calcutta. **PASS: only Service Access & Ownership Handover regenerated, version 1.3, 23 A4 portrait pages.** Admin v1.3 (47), Technical v1.1 (44) and Developer v1.1 (28) PDFs and sources remain byte-for-byte unchanged. Total package: 142 pages.

## Current scope statement

'''+STATEMENT+'''

The statement appears verbatim in the Ownership Markdown, owner-answer ledger and PDF. Earlier undecided wording is absent from the current Ownership source/PDF and owner checklist. Backup-only questions are now OUT OF SCOPE (9); all 151 IDs remain, with 7 confirmed, 35 partial and 100 action-required rows. Unrelated security/access, financial and code-rollback questions remain open. Future recovery reference material is explicitly outside the agreed current scope; no provider backup state, service provision or successful restore is inferred.

## Verification results

| Check | Result |
|---|---|
| PDF open/render | pypdf and PDFium open; all 23 pages rendered at scale 1.65 |
| Visual review | Every final page inspected in labelled sheets; cover, scope/register and acceptance pages additionally enlarged; no clipping, overlapping text, missing table rows or blank pages observed |
| Source completeness | 385 / 385 source blocks complete, zero interrupted blocks |
| Layout | Chromium bounds checks pass; consistent headers/footers, v1.3 metadata and sequential 1-23 page numbers |
| Navigation | 17 same-volume destinations valid; 72 URI annotations checked for portable paths, existing local targets, Markdown headings and companion PDF page ranges |
| Warnings | 88 source pending labels preserved; 89 in PDF including cover warning |
| Privacy | Targeted credential screening of source, HTML, extracted text, metadata and annotation URIs passes; Ownership has no embedded images or attachments |
| Preservation | Other three PDFs/manuals, all original/publication screenshots, prior QA records, application diff and staging unchanged |

No public HTTP availability recheck was made this time; previous HEAD results below are historical only. Relative local-file links depend on PDF viewer security and distribution of the referenced files. This is not PDF/A, PDF/UA, forensic privacy certification or a hosted/recovery test. No application build/tests are needed or claimed for this documentation-only change.

## Evidence and remaining limitations

- [Ownership v1.3 QA and hashes](OWNERSHIP-v1.3-QA.json), [release manifest](RELEASE-MANIFEST.json), [current scope and package notes](README.md).
- Rendered pages, contact sheets and extracted text: `node_modules/.cache/ownership-scope-v1.3/pages/SERVICE-OWNERSHIP-HANDOVER/`; local ignored QA cache, not a release dependency.
- Owner confirmations remain attestations; unprovided technical roles/settings, event dates, scheduler/analytics details and signed maintenance terms remain pending.
- The Admin v1.3 PDF intentionally retains the earlier undecided backup wording because the user required other PDFs unchanged. Current Ownership v1.3 and README supersede that wording. Earlier QA/manifest history is retained and explicitly historical.

No application code, Production setting/data, service account, payment/refund, dependency installation, commit, push or deployment was changed or performed.

---

## Historical QA records (superseded where stated above)

'''+old, encoding='utf-8')

manifest_path = RELEASE/'RELEASE-MANIFEST.json'
m = json.loads(manifest_path.read_text())
old_owner = next(p for p in m['pdfs'] if p['key']==KEY)
m['publication_history_before_ownership_scope_v1_3'] = {
    'ownership_pdf': old_owner, 'pdf_links': m['pdf_links'], 'visual_review': m['visual_review']}
q['version']='1.3'
q['path']=pdf.relative_to(ROOT).as_posix()
renders=[{'page':i,'sha256':sha(CACHE/f'pages/{KEY}/page-{i:03}.png')} for i in range(1,24)]
q['rendered_pages']=renders
m['pdfs']=[q if p['key']==KEY else p for p in m['pdfs']]
m['edition']='Technical 1.1; Developer 1.1; Admin 1.3; Ownership 1.3'
m['total_pages']=sum(p['pages'] for p in m['pdfs'])
for k in ['owner_confirmation_update','owner_admin_pdf_sync']:
    m[k]['record_scope']='Historical record before Ownership v1.3 scope clarification; backup wording superseded by ownership_scope_update.'
m['source_validation']['record_scope']='Historical Phase 4 aggregate; current Ownership checks are in OWNERSHIP-v1.3-QA.json.'
m['pdf_links']={
    'uri_annotations':sum(len(p['uri_links']) for p in m['pdfs']),
    'same_volume_annotations':sum(p['internal_links'] for p in m['pdfs']),
    'errors':[], 'verification_scope':'Ownership v1.3 checked now; unchanged companion checks retained from prior releases.',
    'external_availability_rechecked':False}
m['visual_review']={'pages_reviewed':142,'current_pages_reviewed':23,
    'method':'All 23 Ownership v1.3 pages visually inspected; 119 unchanged companion pages retain prior reviews.',
    'observed_clipping_or_overlap':False}
for rel in ['docs/source/SERVICE-OWNERSHIP-HANDOVER.md',
            'docs/planning/publishing/OWNER-VERIFICATION-CHECKLIST.md',
            'docs/planning/publishing/publish-ownership-scope-v1.3.py',
            'docs/planning/publishing/finalize-ownership-scope-v1.3.py',
            'docs/planning/publishing/paginate-ownership-scope-v1.3.js',
            'docs/planning/publishing/SERVICE-OWNERSHIP-HANDOVER-v1.3.html']:
    m['source_hashes'][rel]=sha(ROOT/rel)
m['ownership_scope_update']={'date':'2026-11-05','evidence_class':'Owner instruction in conversation',
    'scope_statement':STATEMENT,'ownership_pdf_version':'1.3',
    'qa_record':'OWNERSHIP-v1.3-QA.json','other_three_pdfs_unchanged':True,
    'admin_older_scope_wording_preserved_and_superseded':True,
    'checklist_status_counts':{'CONFIRMED':7,'PARTIALLY CONFIRMED':35,'ACTION REQUIRED':100,'OUT OF SCOPE':9}}
write(manifest_path,m)
allowed={'docs/source/SERVICE-OWNERSHIP-HANDOVER.md',
         'docs/planning/publishing/OWNER-VERIFICATION-CHECKLIST.md',
         pdf.relative_to(ROOT).as_posix(),
         'docs/releases/final/README.md','docs/releases/final/QA-REPORT.md',
         'docs/releases/final/RELEASE-MANIFEST.json'}
changed=[rel for rel,digest in baseline['docs'].items() if sha(ROOT/rel)!=digest]
assert set(changed)<=allowed,changed
staged=subprocess.check_output(['git','diff','--cached','--binary'],cwd=ROOT)
app=subprocess.check_output(['git','diff','--binary','--','.',':!docs'],cwd=ROOT)
assert hashlib.sha256(staged).hexdigest()==baseline['staged']
assert hashlib.sha256(app).hexdigest()==baseline['application_diff']
assert all(sha(RELEASE/p['filename'])==p['sha256'] for p in m['pdfs'])
assert all(sha(ROOT/rel)==digest for rel,digest in m['source_hashes'].items())
record={'version':'1.3','date':'2026-11-05','scope_statement':STATEMENT,'pdf':q,
        'source_hashes':{rel:sha(ROOT/rel) for rel in allowed if not rel.endswith('.pdf')},
        'visual_review':m['visual_review'],'preservation':{'changed_existing_docs':changed,
        'other_three_pdfs_unchanged':True,'application_diff_unchanged':True,'index_unchanged':True},
        'source_complete':True,'credential_pattern_screening':'pass',
        'links':'17 internal and 72 URI annotation targets checked; HTTP availability not repeated',
        'limitations':['Owner statements are not hosted verification.',
            'Admin older scope wording preserved as requested; current Ownership and README supersede it.',
            'Local links may be restricted by PDF viewer; no PDF/A or PDF/UA certification.']}
write(RELEASE/'OWNERSHIP-v1.3-QA.json',record)
print('Promoted Ownership v1.3, 23 pages. Six existing files updated; other documents, application and index preserved.')
