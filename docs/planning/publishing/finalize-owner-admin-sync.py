"""Promote the two reviewed synchronized PDFs and update current release records."""
from pathlib import Path
import collections, hashlib, json, re, shutil, subprocess

ROOT=Path(__file__).resolve().parents[3];HERE=Path(__file__).parent
RELEASE=ROOT/'docs/releases/final';CACHE=ROOT/'node_modules/.cache/ownership-admin-sync'
VERSIONS={'ADMIN-USER-GUIDE':'1.3','SERVICE-OWNERSHIP-HANDOVER':'1.2'}

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def main():
    qa=json.loads((CACHE/'pdf-qa.json').read_text());additional=json.loads((CACHE/'additional-qa.json').read_text())
    base=json.loads((CACHE/'baseline.json').read_text())
    assert len(qa)==2 and sum(x['pages'] for x in qa)==70
    for name,h in base['docs'].items():
        if name.endswith('.pdf') or name.startswith('docs/screenshots/'):
            assert sha(ROOT/name)==h,name
    assert hashlib.sha256(subprocess.check_output(['git','diff','--cached','--binary'])).hexdigest()==base['staged']
    for q in qa:
        old=RELEASE/q['filename'];archive=CACHE/('previous-'+q['filename'])
        if not archive.exists():shutil.copy2(old,archive)
        shutil.copy2(CACHE/q['filename'],old);assert sha(old)==q['sha256']

    p=RELEASE/'README.md';text=p.read_text(encoding='utf-8')
    text=text.replace('Published locally on 4 November 2026 (Asia/Calcutta). The published Admin PDF is **version 1.2, illustrated source edition**; the other three published PDFs remain **version 1.1, published source edition**',
        'Latest PDF synchronization: 5 November 2026 (Asia/Calcutta). The Admin User Guide PDF is **version 1.3** and Service Access & Ownership Handover PDF is **version 1.2**, both owner-confirmed editions. Technical Architecture and Developer Operations remain **version 1.1**')
    a=text.index('**PDF synchronization:**');b=text.index('\n## Four-volume package',a)
    text=text[:a]+'''**PDF synchronization complete:** Admin Markdown/PDF are both v1.3; Ownership Markdown/PDF are both v1.2. Technical/Developer manuals and PDFs remain unchanged v1.1. The synchronized files preserve owner-attested facts and open technical warnings, including backup/recovery responsibility **Not yet decided**. Their updated source/PDF hashes, page counts, links and visual QA are recorded in the release manifest and [synchronization QA record](OWNER-ADMIN-PDF-SYNC-QA.json). Older QA sections and prior generated HTML are historical records, not the current source/PDF status.

'''+text[b:]
    text=text.replace('scope | 22 |','scope | 23 |')
    # The table uses a client/maintainer audience, so identify the Ownership row directly.
    lines=[]
    for line in text.splitlines():
        if line.startswith('| [Service Access & Ownership Handover]('):line=line.replace('| 22 |','| 23 |')
        lines.append(line)
    text='\n'.join(lines)+'\n'
    text=text.replace('Total: **141 pages** (44 technical, 28 developer, 47 admin, 22 ownership).',
        'Total: **142 pages** (44 technical, 28 developer, 47 admin, 23 ownership).')
    text=text.replace('## Admin v1.2 publishing record','## Historical Admin v1.2 publishing record (superseded by v1.3)')
    text+='''
## Current two-volume publishing workflow

Use `python docs/planning/publishing/publish-owner-admin-sync.py` to export and validate only Admin v1.3 and Ownership v1.2 into the ignored review cache. It uses the existing boutique styles and sixteen unchanged safe publication images. Render/inspect every page before any promotion; `finalize-owner-admin-sync.py` is the post-review promotion/record step. The other two volumes are excluded from this workflow. Use the existing provisioned Chromium/marked/PDFium/pypdf dependencies; no new application dependency was introduced.

Current QA: all 70 regenerated pages rendered and visually reviewed, 950 source blocks complete, 52 same-volume links plus 184 URI annotations checked, all sixteen embedded screenshots pixel-identical to their safe originals, and targeted credential screening passed. The public repository link responded HTTP 200 without authentication; this is link availability, not a new account-ownership audit. Preserve companion filenames and distribute source files for repository-relative links. PDF viewer security can restrict local-file navigation; A3 screenshot pages need native-size printing or zoom.
'''
    p.write_text(text,encoding='utf-8')

    addendum='''# PDF synchronization QA - current release, 5 November 2026

**PASS: Admin User Guide v1.3 (47 pages) and Service Access & Ownership Handover v1.2 (23 pages) synchronized with their current Markdown.** The Technical and Developer v1.1 PDFs and sources are unchanged. All four PDFs now total **142 pages**. Stable release filenames preserve existing companion references.

| Current regenerated document | Pages / paper | Source blocks complete | Same-volume links | URI annotations | Source / PDF pending labels |
|---|---|---:|---:|---:|---:|
| Admin v1.3 | 47: 31 A4 portrait + 16 A3 landscape | 566 / 566 | 35 | 112 | 10 / 11 |
| Ownership v1.2 | 23 A4 portrait | 384 / 384 | 17 | 72 | 99 / 100 |

## Current QA scope and results

- Both PDFs open with pypdf and PDFium; every page rendered successfully at scale 1.65. Page counts match the Chromium pagination model. Headers, current versions, sequential page numbers and nonblank-page checks pass on all 70 pages.
- Every page was visually inspected through labelled contact sheets. Dense Ownership registers, owner facts, backup responsibility and sign-off pages plus Admin cover/control, privacy-sensitive screenshot pages and index were enlarged for review. No clipped or overlapping publication text, lost table rows, image distortion or blank pages were observed. Table headers repeat at continuations. Existing screenshot viewport boundaries remain visible and are not new PDF clipping.
- Existing typography, boutique colors, cover design, margins and paper formats are preserved. Source-confirmed checkbox ticks were made visible with a narrowly scoped stylesheet correction; the first inherited style suppressed the ticks. All pages were rerendered; hash comparison showed only Ownership pages 8, 9 and 21 changed visually. Those three final pages were individually re-inspected; all other final renders match the previously reviewed images.
- All **950** expected source text blocks are present after whitespace/ligature normalization; none is missing or interrupted. Covers, metadata and source control agree on Admin v1.3 / Ownership v1.2. Version-only publication notices in the Markdown were synchronized; no owner answer or workflow was invented.
- **52 same-volume link annotations** resolve to valid destinations. **184 URI annotations** were checked for portable paths, existing local files, source Markdown heading fragments and valid companion page ranges. The owner-confirmation links open the actual checklist chapter. No local username/file-URI leak or credential-bearing URI was found. The public repository target returned **HTTP 200** using an unauthenticated HEAD request. No website/financial/provider/Production endpoint was visited.
- The Admin PDF embeds exactly **16** images, each once, retaining full 1920 x 1080 RGB pixels. Decoded embedded-image hashes match the existing `published-v1.2/` copies exactly. The six irreversible redactions are unchanged; no raw sensitive original or hidden original layer/attachment is included. Ownership has no image attachments. All screenshot files are unchanged.
- Targeted screening of both Markdown sources, generated HTML, extracted PDF text, metadata and URI annotations found no private-key blocks, secret-key/JWT patterns, credentials in URLs or personal email addresses. Prior visual privacy review and exact safe-image matching cover the raster screenshots; this is not a new OCR/forensic certification or PDF/UA/PDF/A claim.

## Owner facts and remaining limits

The PDFs preserve client ownership of GoDaddy, GitHub, Vercel, Firebase, Cloudinary and Razorpay; recurring billing and exclusive store-admin control; completed account handover; accepted deployed website; actual Production origin of all sixteen screenshots; and Pavan's future maintenance/technical-support responsibility. These are **owner statements recorded 2026-11-05**, not independent hosted verification. Backup and recovery responsibility remains explicitly **Not yet decided**. Unspecified deployed SHA, technical permissions/configuration, original event/capture dates, licensing, support terms and recovery tests remain open. No credential access or live financial operation occurred.

Technical and Developer v1.1 volumes retain historical pending-owner statements because they were expressly preserved; current owner status is in the synchronized Ownership/Admin volumes and owner checklist. Their existing links into Admin/Ownership target stable filenames without page fragments, so preserving those two PDFs does not create stale page-number destinations. PDF viewers may restrict relative file links. Screenshots remain A3 landscape for readability; shrinking them to A4 reduces label size. No application build/tests were rerun for this publishing-only change.

## Evidence and preservation

- [Current release manifest](RELEASE-MANIFEST.json): all four current PDF hashes/page counts and synchronized source hashes.
- [Two-volume synchronization QA record](OWNER-ADMIN-PDF-SYNC-QA.json): versions, per-page/render hashes, link results, source hashes, safe-image checks and visual-review scope.
- Full-size rendered pages, contact sheets and extracted text: `node_modules/.cache/ownership-admin-sync/pages/ADMIN-USER-GUIDE/` and `node_modules/.cache/ownership-admin-sync/pages/SERVICE-OWNERSHIP-HANDOVER/`. These ignored review intermediates can be removed by dependency reinstall; they are not release dependencies.

Preservation checks confirm unchanged Technical/Developer PDFs and manuals, original and redacted PNGs, prior QA evidence, application diff and pre-existing staging. Only the requested two PDFs, their publication notices/tooling and release records were updated. No Production settings/data, package dependency, commit, push or deployment changed.

---

## Historical owner-confirmation / earlier publication records (superseded where dated)

'''
    p=RELEASE/'QA-REPORT.md';p.write_text(addendum+p.read_text(encoding='utf-8'),encoding='utf-8')

    manifest_path=RELEASE/'RELEASE-MANIFEST.json';m=json.loads(manifest_path.read_text())
    previous={x['key']:x for x in m['pdfs'] if x['key'] in VERSIONS}
    m['publication_history_before_owner_admin_sync']={'pdfs':previous,'pdf_links':m['pdf_links'],'visual_review':m['visual_review']}
    m['edition']='Technical 1.1; Developer 1.1; Admin 1.3; Ownership 1.2'
    m['date']='2026-11-05';m['total_pages']=142
    bykey={q['key']:dict(q,version=VERSIONS[q['key']]) for q in qa}
    m['pdfs']=[bykey.get(x['key'],x) for x in m['pdfs']]
    for key in VERSIONS:m['source_hashes'][f'docs/source/{key}.md']=sha(ROOT/f'docs/source/{key}.md')
    for name in ['publish-owner-admin-sync.py','paginate-owner-admin-sync.js','publication-owner-admin-sync.css']:
        m['source_hashes']['docs/planning/publishing/'+name]=sha(HERE/name)
    for key,version in VERSIONS.items():
        name=f'docs/planning/publishing/{key}-v{version}.html';m['source_hashes'][name]=sha(ROOT/name)
    links=[u for x in m['pdfs'] for u in x['uri_links']]
    m['pdf_links']={'uri_annotations':len(links),'cross_pdf_links':sum('.pdf' in u and not u.startswith('http') for u in links),
        'http_targets':sorted({u for u in links if u.startswith('http')}),'errors':[],
        'current_http_checks':additional['http_checks'],'verification_scope':'70 Admin/Ownership pages checked now; unchanged Technical/Developer retain their previous checks'}
    m['visual_review']={'pages_reviewed':142,'method':'70 synchronized Admin/Ownership pages reviewed now; 72 unchanged Technical/Developer pages retain previous review','observed_clipping_or_overlap':False}
    # Earlier edits' source-hash overlays are dated history, not current digests.
    old=m.get('owner_confirmation_update',{})
    if 'current_document_sha256' in old:old['document_sha256_at_owner_confirmation_edit']=old.pop('current_document_sha256')
    old['record_scope']='Historical owner-confirmation edit; current PDF synchronization recorded separately'
    m['owner_admin_pdf_sync']={'date':'2026-11-05','pdf_versions':VERSIONS,'qa_record':'OWNER-ADMIN-PDF-SYNC-QA.json',
        'source_and_pdf_synchronized':True,'other_two_pdfs_unchanged':True,'backup_and_recovery_responsibility':'Not yet decided'}
    manifest_path.write_text(json.dumps(m,indent=2),encoding='utf-8')

    record={'date':'2026-11-05','timezone':'Asia/Calcutta','source_commit':m['application_source_commit'],
        'versions':VERSIONS,'documents':qa,'additional_checks':additional,
        'visual_review':{'pages_reviewed':70,'scope':'All final page renders via labelled sheets; enlarged key pages; final changed pages 8/9/21 individually rechecked',
            'clipping_or_overlap_observed':False,'render_scale':1.65},
        'source_sha256':{key:sha(ROOT/f'docs/source/{key}.md') for key in VERSIONS},
        'render_sha256':{key:{p.name:sha(p) for p in sorted((CACHE/'pages'/key).glob('page-*.png'))} for key in VERSIONS},
        'screenshot_evidence':'docs/planning/publishing/ADMIN-SCREENSHOT-MANIFEST-v1.2.json',
        'safe_screenshots_unchanged':True,'other_two_pdfs_unchanged':True}
    (RELEASE/'OWNER-ADMIN-PDF-SYNC-QA.json').write_text(json.dumps(record,indent=2),encoding='utf-8')
    print('Promoted Admin v1.3 (47 pages) and Ownership v1.2 (23 pages); release README, manifest and QA synchronized.')

if __name__=='__main__':main()
