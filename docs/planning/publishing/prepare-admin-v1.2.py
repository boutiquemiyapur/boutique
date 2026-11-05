"""Prepare deterministic, non-destructive screenshot redactions and Admin v1.2 source.

No application imports, network operations or fabricated UI/data. Original PNGs
are retained. Opaque rectangles replace the sensitive pixels in fresh RGB PNGs.
"""
from pathlib import Path
import hashlib, html, json, re, sys
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).parent
SOURCE = ROOT / 'docs/source/ADMIN-USER-GUIDE.md'
ORIGINALS = ROOT / 'docs/screenshots/admin'
OUTPUT = ORIGINALS / 'published-v1.2'
CACHE = ROOT / 'node_modules/.cache/admin-v1.2'
# Coordinates are pixel bounds (right/bottom exclusive) on the supplied 1920x1080 PNGs.
MASKS = {
 2: [(385,386,465,429),(765,386,845,429),(1143,386,1223,429),(1520,386,1600,429),
     (385,517,465,560),(765,517,845,560),(1143,517,1303,560),(1520,517,1600,560),
     (385,648,465,691)] + [(392,y,685,min(y+43,1080)) for y in [838,909,980,1051]] + [(958,y,1022,min(y+23,1080)) for y in [838,909,980,1051]],
 12: [(387,298,690,345),(387,386,690,433),(1015,302,1255,337),(1015,389,1255,424),
      (1517,305,1689,335),(1517,392,1689,422)],
 13: [(394,353,415,378)] + [(x1,y,x2,min(y+62,1080)) for y in [412,520,628,736,844,952,1060] for x1,x2 in [(413,733),(791,1019),(1170,1265)]],
 14: [(412,42,716,98),(791,42,1020,91),(1172,50,1220,84),
      (483,134,861,181),(430,217,678,284),(1250,337,1276,417),
      (1375,301,1577,328),(1426,381,1480,406),(1423,430,1503,455),
      (1434,456,1630,481),(1300,707,1811,870),(1373,1027,1571,1052)],
 15: [(412,23,731,81),(791,23,1020,81),(1172,31,1220,64),
      (412,130,735,185),(791,130,1020,181),(1172,138,1220,173),
      (483,223,861,272),(430,308,678,374),(1250,428,1276,505),
      (1375,391,1575,416),(1426,471,1480,496),(1423,521,1503,546),
      (1690,731,1753,763),(1300,794,1796,855),(1373,1013,1571,1039)],
 16: [(722,464,980,489)],
}
SCENES = [
 (1,1,'Protected admin access','The signed-out access guard and Sign in button. The login form is not pictured.'),
 (2,2,'Dashboard and navigation','Desktop dashboard and sidebar. Customer/order details and business financial metrics are redacted; mobile navigation is not pictured.'),
 (3,3,'Products table','Catalog rows and Add product, Edit, Disable and Archive controls. The Add/Edit forms are not pictured here.'),
 (4,5,'Selling-price calculation mode','Product pricing editor with selling-price mode, optional MRP, discount and computed summary. Discount-driven mode is not pictured.'),
 (5,5,'Product options','Saved size/color controls and the unconfigured variant-inventory section. A configured variant matrix is not pictured.'),
 (6,5,'Shared-stock inventory editor','Available units and Save changes, Save & next, Discard and Back to inventory controls. Variant and stale-version views are not pictured.'),
 (7,4,'Category management','Category table and Add category form. The public Shop by Collection row is not pictured.'),
 (8,6,'Media preview and completed upload notice','Existing brand-logo preview in a product editor with Replace/Remove controls and a completed-upload notice. This is not a product photograph or proof of a saved product; progress/error states are not pictured.'),
 (9,7,'Banner management','Banner list with desktop/mobile thumbnails and Edit/Delete controls. Banner editor fields and storefront slides are not pictured.'),
 (10,7,'Storefront copy editor','Website Content text fields. Lower save controls, About and Contact editors are not pictured.'),
 (11,8,'Sale campaign management','Paused/archived campaign rows and available actions. Draft membership, opened preview and scheduled/active rows are not pictured.'),
 (12,10,'Customer enquiries','Enquiry search, status filter and View controls. Identity, message text and timestamps are redacted; Customers and enquiry-detail views are not pictured.'),
 (13,11,'Orders list and payment filter','Collapsed order rows, search, payment filter and Export visible orders. Customer/order details and amounts are redacted. Expanded fulfilment options are not pictured; no export was run.'),
 (14,12,'Approved cancellation outcome','Existing Cancellation approved and PROCESSED display. Customer/order/item/refund details, sensitive free text and audit entries are redacted. Decision/quote controls are not pictured. The image does not certify provider settlement or bank credit.'),
 (15,13,'Refund awaiting enablement','Existing AWAITING ENABLEMENT notice and disabled Refund Now control. Customer/order/item details, amounts, free text and audit entries are redacted. Settings/history and confirmation dialogs are not pictured; no refund was performed for publication.'),
 (16,14,'Store inventory and checkout settings','Low-stock threshold and checkout-charge controls, with the adjacent refund settings panel. The staff UID is redacted. The displayed refund setting is historical image evidence, not verified current Production configuration.'),
]

def main():
    OUTPUT.mkdir(exist_ok=True)
    manifest=[]
    for n,chapter,title,caption in SCENES:
        sid=f'S{n:02d}'
        original=next(p for p in ORIGINALS.glob('*.png') if p.name.startswith(sid))
        before=Image.open(original).convert('RGB')
        assert before.size==(1920,1080)
        image=before.copy();draw=ImageDraw.Draw(image)
        for x1,y1,x2,y2 in MASKS.get(n,[]):
            draw.rectangle((x1,y1,x2-1,y2-1),fill=(34,42,52))
        target=OUTPUT/f'{sid}-admin-v1.2.png'
        image.save(target,format='PNG')
        check=Image.open(target).convert('RGB')
        # All pixels outside the documented masks are unchanged; all mask pixels
        # are solid, opaque replacements. No alpha, layers or source-text payload.
        diff=ImageChops.difference(before,check)
        for box in MASKS.get(n,[]):
            assert check.crop(box).getextrema()==((34,34),(42,42),(52,52))
            ImageDraw.Draw(diff).rectangle((box[0],box[1],box[2]-1,box[3]-1),fill=0)
        assert diff.getbbox() is None
        assert not check.info
        manifest.append({'id':sid,'original':original.relative_to(ROOT).as_posix(),
            'published':target.relative_to(ROOT).as_posix(),'chapter':chapter,'title':title,
            'caption':caption,'size':[1920,1080],'redacted':n in MASKS,
            'mask_bounds_exclusive':MASKS.get(n,[]),
            'original_sha256':hashlib.sha256(original.read_bytes()).hexdigest(),
            'published_sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
    (HERE/'ADMIN-SCREENSHOT-MANIFEST-v1.2.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
    if '--images-only' in sys.argv:
        print('Rebuilt publication images only; source unchanged.')
        return
    text=SOURCE.read_text(encoding='utf-8')
    assert '1.1 published source edition' in text, 'Run once against original v1.1 source'
    text=text.replace('1.1 published source edition','1.2 illustrated source edition',1)
    text=text.replace('No approved anonymized screenshots were supplied for this guide. Clearly marked capture placeholders appear in chapter 17; they are not images of the current website. Source references are included so a developer can verify each procedure without making you read application code.',
        'Version 1.2 includes exactly one representative supplied screenshot for each S01-S16 entry, placed beside its subject chapter and indexed in chapter 17. Six images use irreversible opaque redactions; originals are excluded from the published guide. These images illustrate the visible controls only, not every procedural state. Capture environment/date, operator, deployed version and media rights remain `PENDING OWNER VERIFICATION`. Source references let a developer verify procedures against the implementation.')
    text=text.replace('[Screenshot placeholders and capture instructions](#17-screenshot-placeholders-and-capture-instructions)', '[Screenshot index and evidence limits](#17-screenshot-index-and-evidence-limits)')
    start=text.index('## 17. Screenshot placeholders and capture instructions')
    end=text.index('## 18. Verification and remaining limits',start)
    index='''## 17. Screenshot index and evidence limits

The revised requirement is **one representative image per entry**, not complete visual coverage of every workflow. All 16 entries are illustrated in the subject chapters. Captions identify views not supplied. No mock UI, invented data, mobile view or financial confirmation was generated. Opaque dark blocks denote redacted source pixels, not application UI. The untouched originals must not be included in the distribution package because six contain private information.

All publication images are 1920 x 1080 RGB PNGs. In the PDF, each is a full-page A3 landscape illustration to retain control-label readability; zoom or print at native size. Capture date/time, URL/environment, CSS viewport/DPR, authorized operator, deployed SHA and asset rights are `PENDING OWNER VERIFICATION`. A test-labelled product or displayed stored status does not prove non-Production isolation or bank settlement.

| ID | Representative image | Subject chapter | Privacy treatment |
|---|---|---|---|
'''
    for item in manifest:
        index+=f"| [{item['id']}](#{item['id'].lower()}) | {item['title']} | {item['chapter']} | {'Opaque redactions; see caption' if item['redacted'] else 'No sensitive fields visibly identified'} |\n"
    index+='\nThis illustrated edition does not certify current hosted behavior or a completed operator walkthrough. No live admin navigation, upload, settings write, export, payment or refund was performed during publication. Additional procedural subviews remain optional future evidence, not fabricated completion claims.\n\n'
    text=text[:start]+index+text[end:]
    text=text.replace('Phase 4 publishes a PDF without replacing the screenshot placeholders or closing owner confirmations.', 'Version 1.2 adds 16 representative images and preserves unresolved owner confirmations. The earlier multi-view capture plan remains historical; the revised one-image-per-entry requirement is complete, while absent procedural states remain explicitly identified in captions.')
    # Place each image exactly once, at the end of the relevant subject chapter.
    for chapter in sorted({x['chapter'] for x in manifest},reverse=True):
        m=re.search(rf'^## {chapter+1}\. ',text,re.M)
        assert m,chapter
        figures=''
        for item in manifest:
            if item['chapter']!=chapter:continue
            sid=item['id'];uri='../screenshots/admin/published-v1.2/'+sid+'-admin-v1.2.png'
            caption=item['caption']+' Supplied desktop image; capture provenance and deployed version unverified.'
            figures+=f'<figure class="admin-screenshot" id="{sid.lower()}">\n<h3>{sid} / {html.escape(item["title"])}</h3>\n<img src="{uri}" alt="{html.escape(sid+": "+item["title"])}">\n<figcaption>{html.escape(caption)}</figcaption>\n</figure>\n\n'
        text=text[:m.start()]+figures+text[m.start():]
    SOURCE.write_text(text,encoding='utf-8')
    print('Prepared 16 images, six irreversibly redacted; originals unchanged. Updated Admin source only.')

if __name__=='__main__':main()
