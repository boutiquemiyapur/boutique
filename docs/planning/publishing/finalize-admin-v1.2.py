"""Promote the reviewed Admin PDF and update its release records only."""
from pathlib import Path
import collections, hashlib, json, re, shutil, subprocess

ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).parent
RELEASE=ROOT/'docs/releases/final'
CACHE=ROOT/'node_modules/.cache/admin-v1.2'
KEY='ADMIN-USER-GUIDE'

def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def main():
    qa=json.loads((CACHE/'pdf-qa.json').read_text())[0]
    geometry=json.loads((CACHE/(KEY+'.geometry.json')).read_text())
    images=json.loads((HERE/'ADMIN-SCREENSHOT-MANIFEST-v1.2.json').read_text())
    base=json.loads((CACHE/'baseline.json').read_text())
    assert qa['pages']==47 and len(geometry['images'])==16 and not geometry['problems']
    # Before promotion, confirm that all original screenshots and three other
    # manuals/PDFs remain byte-for-byte identical to this task's baseline.
    for name,h in base['files'].items():
        if (name.startswith('docs/screenshots/admin/') or
            name.startswith('docs/source/') and not name.endswith('/ADMIN-USER-GUIDE.md') or
            name.startswith('docs/releases/final/') and name.endswith('.pdf')):
            assert digest(ROOT/name)==h,name
    dest=RELEASE/qa['filename']
    shutil.copy2(dest,CACHE/'Admin-User-Guide-v1.1-preserved.pdf')
    shutil.copy2(CACHE/qa['filename'],dest)
    assert digest(dest)==qa['sha256']

    p=HERE/'SCREENSHOT-CHECKLIST.md';s=p.read_text(encoding='utf-8')
    s=s.replace('1.1; supplied-image verification (PDFs unchanged)','Admin 1.2; one representative image per S01-S16 entry')
    s=s.replace('16 PNGs individually inspected: **0 CAPTURED / approved complete sets, 10 PARTIAL, 6 PENDING**',
        '**16 CAPTURED, 0 PARTIAL, 0 PENDING** for the revised representative-image requirement; provenance remains unverified')
    s=s.replace('Existing manuals, PDFs, placeholders and owner-verification labels remain unchanged',
        'Only Admin manual/PDF updated; other three manuals/PDFs and original PNGs preserved; owner-verification labels retained')
    s=s.replace('Chapter 17 of the guide contains all sixteen entries below. One entry can require several genuine views; sixteen entries do not mean exactly sixteen PNGs.',
        'The v1.2 guide indexes all sixteen entries in chapter 17 and embeds one representative image beside each relevant subject chapter. The owner revised the earlier multi-view plan to exactly one image per entry; the extra views below are historical capture targets, not unmet requirements for this edition.')
    a=s.index('The proposed names below preserve');b=s.index('\n| ID |',a)
    s=s[:a]+'''The original page/state targets and proposed filenames are retained as historical planning context. The **current status column measures only the newly authorized one-representative-image requirement**. CAPTURED means the supplied representative is inserted and visually/privacy reviewed for this illustrated edition; it does not certify origin, current Production configuration or every former subview. Six unsafe originals are replaced in the guide by opaque-redacted publication copies. Actual publication copies are linked below; raw supplied filenames are retained in the image manifest and prior verification report.
'''+s[b:]
    s=s.replace('Exact UI state / action required for later capture','Historical multi-view capture targets (scope superseded)').replace('Actual supplied image | Capture status','Published representative | Current capture status')
    lines=[]
    for line in s.splitlines():
        match=re.match(r'\| (S\d\d) \|',line)
        if match:
            item=next(x for x in images if x['id']==match.group(1))
            cells=line.split('|')
            cells[-3]=' ['+item['id']+' publication PNG](../../../screenshots/admin/published-v1.2/'+item['id']+'-admin-v1.2.png) '
            cells[-2]=' **CAPTURED** - One representative inserted in chapter '+str(item['chapter'])+'. '+('Opaque-redacted copy reviewed; raw original remains private. ' if item['redacted'] else 'No sensitive fields visibly identified. ')+item['caption']+' '
            line='|'.join(cells)
        lines.append(line)
    s='\n'.join(lines)+'\n'
    a=s.index('Unprovided subviews remain pending.');b=s.index('\n## 3.',a)
    s=s[:a]+'''All sixteen representative-image entries are complete for v1.2. The former multi-view review found 0 complete sets, 10 partial and 6 privacy-blocked; see the unchanged dated [verification report](SCREENSHOT-VERIFICATION-REPORT.md). That historical result is not retroactively changed. Captions retain the actual visual limits; no extra state has been fabricated.
'''+s[b:]
    s=s.replace('## 5. Completion gate and next step','## 5. Original capture gate and current completion boundary')
    s=s.replace('- [ ] Existing sixteen guide placeholders and every `PENDING OWNER VERIFICATION` label preserved until a separately reviewed documentation update.',
        '- [x] All sixteen placeholders replaced by representative images under the revised user instruction; original owner-verification warnings preserved.')
    s=s.replace('- [x] PDF regeneration remains deferred; no application change, Production mutation, financial action, commit, push or deployment during verification.',
        '- [x] Only Admin PDF regenerated as v1.2; no application change, Production mutation, financial action, commit, push or deployment.')
    a=s.index('Next step: resolve privacy blockers');b=s.index('## 6.',a)
    s=s[:a]+'''Next step: review the illustrated Admin v1.2 PDF and resolve provenance, deployed version and media/disclosure rights with the owner. Further UI views are optional future evidence under the revised requirement. Do not distribute unsafe raw originals. No data-changing operations were performed to obtain an image.

'''+s[b:]
    s=s.replace('## 6. Supplied-image verification summary','## 6. Historical raw-image verification summary (before redaction)')
    s+='''
## 7. Version 1.2 completion

**16 CAPTURED / 0 PARTIAL / 0 PENDING representative entries.** Exactly one image for each S01-S16 is embedded once in the relevant guide chapter and indexed in chapter 17. Publication copies retain 1920 x 1080 resolution. S02 and S12-S16 have irreversible opaque pixel masks; the remaining ten retain identical visible pixels. All pixels outside recorded masks are unchanged. Originals are untouched and excluded from the PDF.

The [redaction and integrity manifest](ADMIN-SCREENSHOT-MANIFEST-v1.2.json) records filenames, hashes and mask bounds without copying sensitive values. The [release QA report](../../releases/final/QA-REPORT.md) records PDF review. Capture URL/environment/date/operator, viewport/DPR, deployed SHA and asset rights remain **PENDING OWNER VERIFICATION**. Completion covers illustration placement/privacy/layout only.
'''
    p.write_text(s,encoding='utf-8')

    readme=RELEASE/'README.md';s=readme.read_text(encoding='utf-8')
    s=s.replace('All four documents are **version 1.1, published source edition**',
        'The Admin User Guide is **version 1.2, illustrated source edition**; the other three documents remain **version 1.1, published source edition**')
    s=s.replace('authorized administrators | 31 |','authorized administrators | 47 |')
    s=s.replace('Total: **125 pages**.','Total: **141 pages** (44 technical, 28 developer, 47 admin, 22 ownership).')
    s=s.replace('Distribute the repository/documentation tree when those source links are needed.',
        'Provide the necessary source/documentation files when those source links are needed, excluding the private raw screenshots in `docs/screenshots/admin/`. Only `published-v1.2/` contains the reviewed publication images.')
    s=s.replace('The admin and ownership volumes are entirely A4.',
        'The Admin v1.2 volume has 31 A4 portrait text pages and 16 A3 landscape screenshot pages; the ownership volume remains entirely A4. Use PDF zoom or native-size printing for screenshot labels; shrinking landscape pages onto A4 reduces readability.')
    s=s.replace('All **149 occurrences** of `PENDING OWNER VERIFICATION` in the four manuals remain present,',
        'All original **149 occurrences** of `PENDING OWNER VERIFICATION` in the four manuals are preserved; Admin v1.2 adds two screenshot-provenance warnings, making **151 source occurrences**,')
    s=s.replace('The **16 screenshot placeholders S01-S16** remain clearly labelled, with capture instructions in the admin guide. No approved captures were supplied, and no website screenshots were invented.',
        'The **16 representative screenshots S01-S16** are now inserted beside their relevant Admin chapters and indexed in chapter 17. Six publication copies have irreversible opaque redactions of customer, financial or staff details; originals are preserved privately. The revised one-image-per-entry requirement is complete. Captions identify views not shown; no UI or application data was invented. Capture provenance, environment, deployed version and media rights remain owner-verification items.')
    s=s.replace('Resolve confirmations through authorized owner review, add approved anonymized screenshots in a versioned update, repeat publishing QA and obtain handover sign-off.',
        'Resolve confirmations through authorized owner review, confirm screenshot provenance/media rights, repeat QA for future changes and obtain handover sign-off.')
    s+='''
## Admin v1.2 publishing record

Only the Admin Markdown and PDF were revised. Its stable PDF filename preserves incoming companion links; cover, footers and metadata identify version 1.2. All 47 pages were rendered and visually reviewed, and all sixteen embedded images were verified against the safe publication pixels. See the current addendum in [QA-REPORT.md](QA-REPORT.md) and [Admin integrity record](ADMIN-v1.2-QA.json).

Rebuild only this volume with `python docs/planning/publishing/publish-admin-v1.2.py` after provisioning the existing Phase 4 publishing dependencies. The script exports to the ignored review cache; it does not promote an unreviewed PDF or rebuild the other volumes. The screenshot preparation script records the exact masks; `--images-only` rebuilds derivatives without editing Markdown. Original captures must remain outside distributed packages.
'''
    readme.write_text(s,encoding='utf-8')

    paper=collections.Counter('A3 landscape' if p['size_points'][0]>1000 else 'A4 portrait' for p in qa['page_details'])
    addendum=f'''# Admin v1.2 screenshot publishing QA - current addendum

Date: 2026-11-04, Asia/Calcutta. Application baseline unchanged: `main` / `7a8109d87088707539eb3c2ba3bff48bfbe985b9`. Only the Admin volume was regenerated; the other three volumes remain v1.1 and byte-for-byte unchanged. The Phase 4 report below is preserved historical evidence; its 31-page Admin, placeholder and aggregate counts are superseded by this addendum.

| Check | Current result |
|---|---|
| PDF | `docs/releases/final/{qa['filename']}`; version 1.2 in cover, footers and metadata |
| Pages | **47**: 31 A4 portrait text pages, 16 A3 landscape screenshot pages; combined four-volume package now 141 pages |
| Representative screenshots | **16 complete / 0 partial / 0 pending**, one each S01-S16, embedded exactly once in subject chapters |
| Redacted copies | **6**: S02, S12, S13, S14, S15, S16; ten others retain identical visible pixels |
| Source completeness | **{qa['source_blocks']} source blocks present**, no missing/interrupted block; {qa['text_characters']:,} extracted characters |
| Navigation | **{qa['internal_links']} same-volume links**, **{len(qa['uri_links'])} URI links**; internal destinations resolve, local targets and companion page ranges checked |
| Owner warnings | All original eight Admin source labels retained; ten now in source and eleven in PDF including cover |
| Layout | Zero DOM overflow/bounds failures; page count, headers, sequential page numbers and nonblank-page checks pass |
| Image embedding | Exactly 16 embedded images; decoded RGB pixels match the reviewed safe copies exactly; no raw originals or hidden original image layer |
| PDF opening | pypdf and PDFium both open successfully; every page renders |

## Review performed

Every final page was rendered at scale 1.65 and visually inspected through page-labelled contact sheets. All sixteen screenshot pages and dense troubleshooting/index tables were additionally opened at full render resolution. Reviewed covers, contents, warnings, captions, image sizing, table continuations, margins, headers, footers and numbering. No publishing clipping, overlap or blank pages remain. Some original screenshots show a scrolled/partial form or truncated rows; these existing viewport boundaries were preserved and do not imply missing PDF content. A3 landscape pages keep labels readable at native size/zoom; fitting them onto A4 reduces legibility.

The first draft had empty portrait pages between consecutive screenshots and a source-reference-only page. These were corrected before final promotion. Shared v1.1 pagination/style and the other volumes were not changed.

Opaque rectangles replaced sensitive pixels in fresh RGB PNGs, with no alpha, layers, source text or original metadata. Mask pixel uniformity and equality of every pixel outside the masks were checked. Redacted all visibly identified identities/contact/address, customer-linked order/item details, financial amounts, sensitive message/free text and audit UIDs in the six affected images. The staff UID in S16 is covered. Public catalog prices, public Cloudinary delivery URLs and store charge configuration remain where relevant; these are not signing credentials or customer payment details. No fictional replacement values were inserted.

Targeted credential-pattern screening of Markdown, publication HTML and extracted PDF text/metadata/annotations passed. Visual privacy review and deterministic pixel checks supplement this scan; this is not a claim of forensic/OCR certification or PDF/UA compliance. Sensitive values were not copied into manifests or reports.

## Evidence and limits

- [Screenshot checklist](../../planning/publishing/SCREENSHOT-CHECKLIST.md): current revised scope and historical multi-view targets.
- [Publication-image manifest](../../planning/publishing/ADMIN-SCREENSHOT-MANIFEST-v1.2.json): exact originals/derivatives, SHA256 and exclusive mask bounds, with no private values.
- [Admin QA integrity record](ADMIN-v1.2-QA.json): PDF/source/image/render hashes and screenshot page mapping.
- Review renders and extracted page text: `node_modules/.cache/admin-v1.2/pages/ADMIN-USER-GUIDE/`. They are ignored local QA evidence, not distribution dependencies; dependency reinstall may remove them.

The owner authorized one representative supplied image per S01-S16 entry, superseding the previous multi-view completion gate. Earlier missing subviews (mobile navigation, Add form, discount mode, configured variants, upload error, banner editor, campaign preview and financial confirmation dialogs) were not fabricated and remain identified in captions. The earlier raw-image verification report is unchanged historical evidence.

Capture authenticity/provenance, date/operator, exact URL/environment, viewport/DPR, deployed SHA and image rights remain **PENDING OWNER VERIFICATION**. Screens match source layout visually but do not certify current Production behavior, financial settlement, effective refund settings or an operator walkthrough. External URL availability was not re-probed in this offline publishing pass; previous Phase 4 network findings below remain historical. Current relative companion links into this Admin PDF have no page fragments, so its stable filename preserves their targets. The unchanged v1.1 companion volumes retain historical screenshot-gap statements; this release addendum supersedes them for Admin illustration coverage only.

All original PNGs are preserved; six contain private information and **must not be distributed or committed**. Publish only the reviewed PDF and `published-v1.2/` images. No application code, Production configuration/data, financial operations, exports, live admin navigation, commit, push or deployment occurred. Application tests/builds were not rerun for this documentation-only change; publishing validation is reported above. Existing staging remains unchanged.

---

## Historical Phase 4 v1.1 report (preserved)

'''
    p=RELEASE/'QA-REPORT.md';p.write_text(addendum+p.read_text(encoding='utf-8'),encoding='utf-8')

    mpath=RELEASE/'RELEASE-MANIFEST.json';m=json.loads(mpath.read_text())
    m['edition']='Admin 1.2 illustrated source edition; other volumes 1.1'
    m['total_pages']=141
    m['pdfs']=[dict(qa,version='1.2') if x['key']==KEY else x for x in m['pdfs']]
    m['source_hashes']['docs/source/ADMIN-USER-GUIDE.md']=digest(ROOT/'docs/source/ADMIN-USER-GUIDE.md')
    m['admin_v1_2']={'qa_record':'ADMIN-v1.2-QA.json','pages':47,'screenshots':16,'redacted':6,
        'scope':'Admin-only current validation; other original validation fields remain historical v1.1 evidence'}
    mpath.write_text(json.dumps(m,indent=2),encoding='utf-8')
    record=dict(qa,version='1.2',source_sha256=digest(ROOT/'docs/source/ADMIN-USER-GUIDE.md'),
        screenshots=images,screenshot_pages=geometry['images'],paper_sizes=dict(paper),
        visual_review={'pages_reviewed':list(range(1,48)),'method':'All final page renders via labelled sheets; full-size screenshot and dense-table review','observed_clipping_or_overlap':False},
        render_sha256={p.name:digest(p) for p in sorted((CACHE/'pages'/KEY).glob('page-*.png'))})
    # Geometry evidence contains local file URLs; portable release record uses relative asset paths.
    record['screenshot_pages']=[{'id':x['src'].split('/')[-1][:3],'page':x['page'],'width':x['width'],'height':x['height']} for x in geometry['images']]
    (RELEASE/'ADMIN-v1.2-QA.json').write_text(json.dumps(record,indent=2),encoding='utf-8')
    print('Promoted reviewed Admin v1.2 PDF; updated checklist, release README, QA and integrity records.')

if __name__=='__main__':main()
