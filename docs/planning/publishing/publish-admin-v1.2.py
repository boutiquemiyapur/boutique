"""Offline export and QA of Admin v1.2 only, using the verified Chromium pipeline."""
from pathlib import Path
import hashlib, html, importlib.util, json, os, sys
from urllib.parse import quote, unquote, urlsplit

HERE=Path(__file__).parent.resolve()
spec=importlib.util.spec_from_file_location('phase4',HERE/'publish.py')
pub=importlib.util.module_from_spec(spec);spec.loader.exec_module(pub)
ROOT=pub.ROOT
OLD_CACHE=pub.CACHE
CACHE=ROOT/'node_modules/.cache/admin-v1.2'
CACHE.mkdir(parents=True,exist_ok=True)
KEY='ADMIN-USER-GUIDE'
TITLE='Admin User Guide'
NAME=pub.NAMES[KEY]  # Stable filename preserves companion references; edition is in metadata/cover.
pub.CACHE=CACHE
pub.SPECS=[next(s for s in pub.SPECS if s[0]==KEY)]

def export():
    payload={'key':KEY,'title':TITLE,'subtitle':'A practical illustrated guide to the implemented store manager',
        'audience':'Store owner / authorized administrators','sha':pub.SHA,'diagrams':[],
        'markdown':(ROOT/f'docs/source/{KEY}.md').read_text(encoding='utf-8')}
    template='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AB Collections - Admin User Guide v1.2</title><link rel="stylesheet" href="publication-admin-v1.2.css"></head><body><script src="../../../node_modules/.cache/phase4-publishing/marked-12.0.2.min.js"></script><script>window.publication='+json.dumps(payload).replace('</','<\\/')+'</script><script src="paginate-admin-v1.2.js"></script></body></html>'
    target=HERE/'ADMIN-USER-GUIDE-v1.2.html'
    target.write_text(template,encoding='utf-8')
    with pub.sync_playwright() as p:
        browser=pub.browser_start(p)
        page=browser.new_page(viewport={'width':1600,'height':1200})
        pub.offline(page);errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(target.as_uri())
        page.wait_for_function('window.paginationReady === true',timeout=60000)
        page.emulate_media(media='print');page.evaluate('document.fonts.ready')
        report=page.evaluate('window.publicationReport')
        assert not errors,errors
        assert not report['problems'],report['problems']
        assert len(report['images'])==16
        assert all('/published-v1.2/' in x['src'] and x['width']==1920 for x in report['images'])
        page.pdf(path=str(CACHE/(KEY+'.raw.pdf')),prefer_css_page_size=True,
            print_background=True,display_header_footer=False,tagged=True,outline=True)
        (CACHE/(KEY+'.geometry.json')).write_text(json.dumps(report,indent=2),encoding='utf-8')
        browser.close()
    reports=json.loads((OLD_CACHE/'pagination.json').read_text(encoding='utf-8'))
    reports=[r for r in reports if r['key']!=KEY]+[dict(key=KEY,**report)]
    reader=pub.PdfReader(CACHE/(KEY+'.raw.pdf'))
    writer=pub.PdfWriter();writer.clone_document_from_reader(reader)
    for page in writer.pages:
        for ref in page.get('/Annots',[]):
            action=ref.get_object().get('/A')
            if not action or action.get('/S')!='/URI':continue
            uri=str(action['/URI'])
            if uri.startswith('file:'):
                parsed=urlsplit(uri);path=Path(unquote(parsed.path.lstrip('/')))
                if path.name.endswith('.md') and path.stem in pub.NAMES:
                    companion=next(r for r in reports if r['key']==path.stem)
                    page_no=companion['anchors'].get(unquote(parsed.fragment),1)
                    uri=quote(pub.NAMES[path.stem])+(f'#page={page_no}' if parsed.fragment else '')
                else:
                    uri=quote(os.path.relpath(path,pub.RELEASE).replace('\\','/'))+(('#'+parsed.fragment) if parsed.fragment else '')
                action[pub.NameObject('/URI')]=pub.TextStringObject(uri)
    writer.add_metadata({'/Title':'AB Collections - Admin User Guide','/Author':'AB Collection by Aadya',
        '/Subject':'Version 1.2 illustrated source edition; owner verification pending',
        '/Keywords':'Version 1.2; '+pub.SHA,'/Creator':'Offline HTML/CSS, Chromium and pypdf publishing'})
    writer.write(CACHE/NAME)
    print(f'Exported Admin v1.2: {report["pageCount"]} pages, 16 images, zero DOM bounds failures.',flush=True)

def extra_qa():
    path=CACHE/NAME
    reader=pub.PdfReader(path)
    manifest=json.loads((HERE/'ADMIN-SCREENSHOT-MANIFEST-v1.2.json').read_text())
    geometry=json.loads((CACHE/(KEY+'.geometry.json')).read_text())
    embedded=[]
    for page in reader.pages:
        for image in page.images:
            # The PDF must contain exactly the safe RGB pixels, no raw originals.
            pic=image.image.convert('RGB')
            digest=hashlib.sha256(pic.tobytes()).hexdigest()
            embedded.append(digest)
    expected=[hashlib.sha256(pub.Image.open(ROOT/x['published']).convert('RGB').tobytes()).hexdigest() for x in manifest]
    assert sorted(embedded)==sorted(expected),(len(embedded),len(expected))
    link_count=0
    for page in reader.pages:
        for ref in page.get('/Annots',[]):
            a=ref.get_object();action=a.get('/A',{})
            if action.get('/S')!='/URI':continue
            uri=str(action['/URI']);parsed=urlsplit(uri)
            if not parsed.scheme:
                dest=pub.RELEASE/unquote(parsed.path)
                assert dest.exists() or dest.name==NAME,uri
                if parsed.fragment.startswith('page=') and dest.exists() and dest.name!=NAME:
                    assert int(parsed.fragment[5:])<=len(pub.PdfReader(dest).pages)
            link_count+=1
    print(f'Embedded-pixel integrity: all 16 match safe copies exactly. Relative PDF links validated: {link_count}.',flush=True)

if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'all'
    if mode in ['export','all']:export()
    if mode in ['qa','all']:pub.qa();extra_qa()
