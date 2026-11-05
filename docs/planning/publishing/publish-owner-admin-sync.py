"""Publish only Admin 1.3 and Ownership 1.2; no application or service access.

Uses the existing Chromium/marked/PDFium/pypdf toolchain and boutique styles.
Exports into an ignored review cache. Promotion is a separate post-review step.
"""
from pathlib import Path
import hashlib, importlib.util, json, os, re, sys
from urllib.parse import quote, unquote, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

HERE=Path(__file__).parent.resolve()
spec=importlib.util.spec_from_file_location('phase4',HERE/'publish.py')
pub=importlib.util.module_from_spec(spec);spec.loader.exec_module(pub)
ROOT=pub.ROOT;OLD_CACHE=pub.CACHE
CACHE=ROOT/'node_modules/.cache/ownership-admin-sync';CACHE.mkdir(parents=True,exist_ok=True)
VERSIONS={'ADMIN-USER-GUIDE':'1.3','SERVICE-OWNERSHIP-HANDOVER':'1.2'}
pub.SPECS=[s for s in pub.SPECS if s[0] in VERSIONS]
pub.CACHE=CACHE

def prepare_paginator():
    s=(HERE/'paginate-admin-v1.2.js').read_text(encoding='utf-8')
    s=s.replace('v1.2 / Source ${data.sha.slice(0,7)} / Owner verification pending',
        'v${data.version} / Source ${data.sha.slice(0,7)} / Technical items open')
    s=s.replace('1.2 / Illustrated source publication','${data.version} / Owner-confirmed publication')
    s=s.replace('4 November 2026 / Asia/Calcutta','5 November 2026 / Asia/Calcutta')
    old='Source implementation and isolated tests are distinct from deployed Production behavior. All PENDING OWNER VERIFICATION labels remain unresolved. Sixteen representative supplied images are included with evidence limits and irreversible privacy redactions where needed. Publication does not certify service ownership, financial readiness or handover acceptance.'
    new='The owner confirms client service ownership, recurring billing, exclusive store admin control, completed account handover, website acceptance and actual Production origin of all sixteen screenshots. Pavan is responsible for future maintenance and technical support. Backup and recovery responsibility: Not yet decided. Remaining PENDING OWNER VERIFICATION items require technical evidence. Owner statements are distinct from independent hosted or recovery tests.'
    assert old in s;s=s.replace(old,new)
    (HERE/'paginate-owner-admin-sync.js').write_text(s,encoding='utf-8')

def export():
    prepare_paginator();reports=[]
    with pub.sync_playwright() as p:
        browser=pub.browser_start(p)
        for key,title,subtitle,audience,_ in pub.SPECS:
            if key=='ADMIN-USER-GUIDE':subtitle='A practical illustrated guide to the implemented store manager'
            data={'key':key,'title':title,'subtitle':subtitle,'audience':audience,'sha':pub.SHA,
                'version':VERSIONS[key],'diagrams':[],
                'markdown':(ROOT/f'docs/source/{key}.md').read_text(encoding='utf-8')}
            html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AB Collections - '+title+' v'+VERSIONS[key]+'</title><link rel="stylesheet" href="publication-owner-admin-sync.css"></head><body><script src="../../../node_modules/.cache/phase4-publishing/marked-12.0.2.min.js"></script><script>window.publication='+json.dumps(data).replace('</','<\\/')+'</script><script src="paginate-owner-admin-sync.js"></script></body></html>'
            target=HERE/(key+'-v'+VERSIONS[key]+'.html');target.write_text(html,encoding='utf-8')
            page=browser.new_page(viewport={'width':1600,'height':1200});pub.offline(page);errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)));page.goto(target.as_uri())
            page.wait_for_function('window.paginationReady === true',timeout=60000)
            page.emulate_media(media='print');page.evaluate('document.fonts.ready')
            report=page.evaluate('window.publicationReport')
            assert not errors,errors
            assert not report['problems'],(key,report['problems'])
            assert len(report['images'])==(16 if key=='ADMIN-USER-GUIDE' else 0)
            page.pdf(path=str(CACHE/(key+'.raw.pdf')),prefer_css_page_size=True,
                print_background=True,display_header_footer=False,tagged=True,outline=True)
            (CACHE/(key+'.geometry.json')).write_text(json.dumps(report,indent=2),encoding='utf-8')
            reports.append({'key':key,**report});page.close()
            print(key,'v'+VERSIONS[key],report['pageCount'],'pages, DOM geometry passed.',flush=True)
        browser.close()
    old=json.loads((OLD_CACHE/'pagination.json').read_text(encoding='utf-8'))
    reports+= [r for r in old if r['key'] not in VERSIONS]
    (CACHE/'pagination.json').write_text(json.dumps(reports,indent=2),encoding='utf-8')
    for key,title,*_ in pub.SPECS:
        reader=pub.PdfReader(CACHE/(key+'.raw.pdf'));writer=pub.PdfWriter();writer.clone_document_from_reader(reader)
        for page in writer.pages:
            for ref in page.get('/Annots',[]):
                action=ref.get_object().get('/A')
                if not action or action.get('/S')!='/URI':continue
                uri=str(action['/URI'])
                if uri.startswith('file:'):
                    parsed=urlsplit(uri);path=Path(unquote(parsed.path.lstrip('/')))
                    if path.suffix=='.md' and path.stem in pub.NAMES:
                        companion=next(x for x in reports if x['key']==path.stem)
                        if parsed.fragment:assert unquote(parsed.fragment) in companion['anchors'],uri
                        page_no=companion['anchors'].get(unquote(parsed.fragment),1)
                        uri=quote(pub.NAMES[path.stem])+(f'#page={page_no}' if parsed.fragment else '')
                    else:
                        uri=quote(os.path.relpath(path,pub.RELEASE).replace('\\','/'))+(('#'+parsed.fragment) if parsed.fragment else '')
                    action[pub.NameObject('/URI')]=pub.TextStringObject(uri)
        writer.add_metadata({'/Title':'AB Collections - '+title,'/Author':'AB Collection by Aadya',
            '/Subject':'Version '+VERSIONS[key]+'; owner-confirmed facts; technical verification items open',
            '/Keywords':'Version '+VERSIONS[key]+'; '+pub.SHA,
            '/Creator':'Local HTML/CSS, Chromium and pypdf publishing'})
        writer.write(CACHE/pub.NAMES[key])

def additional_qa():
    manifest=json.loads((HERE/'ADMIN-SCREENSHOT-MANIFEST-v1.2.json').read_text())
    image_hashes=sorted(hashlib.sha256(pub.Image.open(ROOT/x['published']).convert('RGB').tobytes()).hexdigest() for x in manifest)
    results=[];http=set()
    for key,title,*_ in pub.SPECS:
        pdf=CACHE/pub.NAMES[key];reader=pub.PdfReader(pdf)
        decoded=[hashlib.sha256(img.image.convert('RGB').tobytes()).hexdigest() for page in reader.pages for img in page.images]
        assert sorted(decoded)==(image_hashes if key=='ADMIN-USER-GUIDE' else []),key
        assert not reader.attachments
        assert 'Version '+VERSIONS[key] in str(reader.metadata)
        links=0
        for page in reader.pages:
            for ref in page.get('/Annots',[]):
                a=ref.get_object();action=a.get('/A',{})
                if action.get('/S')!='/URI':continue
                uri=str(action['/URI']);parts=urlsplit(uri)
                if not parts.scheme:
                    dest=pub.RELEASE/unquote(parts.path)
                    candidate=CACHE/dest.name if (CACHE/dest.name).exists() else dest
                    assert candidate.exists(),uri
                    if parts.fragment:
                        if parts.fragment.startswith('page='):
                            assert 1<=int(parts.fragment[5:])<=len(pub.PdfReader(candidate).pages),uri
                        elif dest.suffix=='.md':
                            s=dest.read_text(encoding='utf-8');anchor=unquote(parts.fragment)
                            headings={''.join(c for c in re.sub(r'^#+\s*','',line).lower() if c.isalnum() or c in '_- ').replace(' ','-') for line in s.splitlines() if line.startswith('#')}
                            headings.update(re.findall(r'id="([^"]+)"',s));assert anchor in headings,uri
                elif parts.scheme in ('http','https'):http.add(uri)
                assert not re.search(r'://[^/]+@',uri),'URI credentials found; value suppressed'
                links+=1
        text=(CACHE/(key+'.extracted.txt')).read_text(encoding='utf-8')
        for phrase in ['Not yet decided','Pavan','Cloudinary','Razorpay']+(['GoDaddy','GitHub','Vercel','Firebase'] if key=='SERVICE-OWNERSHIP-HANDOVER' else []):
            assert phrase in text,(key,phrase)
        assert not re.search(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}',text),'Personal email found; value suppressed'
        results.append({'key':key,'version':VERSIONS[key],'embedded_images':len(decoded),
            'safe_image_pixels_match':True,'local_links_validated':links,'attachments':0,
            'owner_facts_present':True,'source_sha256':hashlib.sha256((ROOT/f'docs/source/{key}.md').read_bytes()).hexdigest()})
    network=[]
    for uri in sorted(http):
        # Public repository link only; no application/Production/provider call.
        assert uri=='https://github.com/boutiquemiyapur/boutique',uri
        try:
            with urlopen(Request(uri,method='HEAD',headers={'User-Agent':'Documentation-Link-Check'}),timeout=20) as r:
                network.append({'url':uri,'status':r.status,'result':'reachable without authentication'})
        except HTTPError as e:network.append({'url':uri,'status':e.code,'result':'not publicly verified; authentication/private repository may be required'})
        except (URLError,TimeoutError):network.append({'url':uri,'status':None,'result':'network check unavailable; target not verified'})
    (CACHE/'additional-qa.json').write_text(json.dumps({'documents':results,'http_checks':network},indent=2),encoding='utf-8')
    print('Both PDFs: image integrity, owner facts, metadata, portable local links, source fragments and attachment checks passed.',flush=True)
    print('Public link check:',json.dumps(network),flush=True)

if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'all'
    if mode in ('export','all'):export()
    if mode in ('qa','all'):pub.qa();additional_qa()
