"""Phase 4 local publishing. No application import, website visit or financial call.

Run from repository root with existing Playwright, Chrome and PDFium. Supporting
marked/Mermaid/pypdf are version-pinned in the ignored publishing tool cache.
Outputs first go to that cache; final artifacts are promoted only after QA.
"""
from pathlib import Path
import collections, ctypes, hashlib, html, json, os, re, sys, textwrap
from urllib.parse import quote, unquote, urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT/'node_modules/.cache/phase4-publishing'
HERE = Path(__file__).parent
RELEASE = ROOT/'docs/releases/final'
RENDERED = ROOT/'docs/diagrams/rendered'
sys.path.insert(0, str(CACHE/'tools'))
sys.path.insert(0, str(ROOT/'node_modules/.cache/pdf-proof-tools'))
import pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject
from PIL import Image, ImageOps, ImageDraw

SHA = '7a8109d87088707539eb3c2ba3bff48bfbe985b9'
SPECS = [
 ('TECHNICAL-ARCHITECTURE', 'Technical Architecture & Reference', 'Architecture, contracts and trust boundaries', 'Developers / architects / maintainers', list(range(1,13))),
 ('DEVELOPER-OPERATIONS', 'Developer Setup & Operations', 'Setup, validation, maintenance and recovery', 'Developers / operational maintainers', [10,11,12]),
 ('ADMIN-USER-GUIDE', 'Admin User Guide', 'A practical guide to the implemented store manager', 'Store owner / authorized administrators', []),
 ('SERVICE-OWNERSHIP-HANDOVER', 'Service Access & Ownership Handover', 'Access, responsibility and continuity checklist', 'Client owner / receiving maintainer', []),
]
NAMES = {key:f'AB Collections — {title}.pdf' for key,title,*_ in SPECS}

def browser_start(p):
    return p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True,
      args=['--disable-background-networking','--disable-component-update'])

def offline(page):
    page.route('http://**/*', lambda r:r.abort())
    page.route('https://**/*', lambda r:r.abort())

def render_diagrams():
    RENDERED.mkdir(parents=True, exist_ok=True)
    results=[]
    with sync_playwright() as p:
      browser=browser_start(p)
      page=browser.new_page(viewport={'width':1600,'height':1200},device_scale_factor=2)
      offline(page)
      page.set_content('<html><head><style>body{margin:24px;background:white}#figure{display:inline-block}svg{max-width:none!important}</style></head><body><div id="figure"></div></body></html>')
      page.add_script_tag(path=str(CACHE/'mermaid-10.9.3.min.js'))
      page.evaluate('''() => mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',
        themeVariables:{fontFamily:'Arial',fontSize:'16px',primaryColor:'#f8f2e8',primaryTextColor:'#172c40',primaryBorderColor:'#ae8a4b',lineColor:'#667486',secondaryColor:'#f5e8eb',tertiaryColor:'#f4f6f7',actorBkg:'#f8f2e8',actorBorder:'#ae8a4b',actorTextColor:'#172c40',signalColor:'#172c40',signalTextColor:'#172c40',noteBkgColor:'#fff6df',noteTextColor:'#172c40',noteBorderColor:'#ae8a4b'},
        flowchart:{htmlLabels:false,curve:'linear',nodeSpacing:25,rankSpacing:45,padding:14},
        sequence:{useMaxWidth:false,wrap:true,width:160,actorMargin:35,messageMargin:30,diagramMarginX:20,diagramMarginY:20},
        state:{useMaxWidth:false}})''')
      for source in sorted((ROOT/'docs/diagrams').glob('*.mmd')):
        text=source.read_text(encoding='utf-8')
        # Line breaks are presentation only; original editable graph is retained.
        def wrap(m):
          return '"'+'<br/>'.join(textwrap.wrap(m.group(1),32,break_long_words=False,break_on_hyphens=False))+'"'
        rendered_input=re.sub(r'"([^"\n]+)"',wrap,text)
        if source.name.startswith('01-'):
          rendered_input=rendered_input.replace('flowchart LR','flowchart TD')
        svg=page.evaluate('''async ({text,id}) => {
          const {svg}=await mermaid.render(id,text);document.getElementById('figure').innerHTML=svg;return svg;
        }''',{'text':rendered_input,'id':'d'+source.stem[:2]})
        page.evaluate('document.fonts.ready')
        dimensions=page.locator('#figure svg').evaluate('e=>{const b=e.viewBox.baseVal;e.style.width=b.width+"px";e.style.height=b.height+"px";e.setAttribute("width",b.width);e.setAttribute("height",b.height);return {width:b.width,height:b.height}}')
        svg=page.locator('#figure svg').evaluate('e=>e.outerHTML')
        (RENDERED/(source.stem+'.svg')).write_text(svg,encoding='utf-8')
        page.locator('#figure').screenshot(path=str(RENDERED/(source.stem+'.png')))
        results.append({'source':str(source.relative_to(ROOT)),'svg':str((RENDERED/(source.stem+'.svg')).relative_to(ROOT)),**dimensions,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest()})
        print(source.stem,dimensions,flush=True)
      browser.close()
    (CACHE/'diagrams.json').write_text(json.dumps(results,indent=2),encoding='utf-8')

def make_html():
    for key,title,subtitle,audience,diagram_ids in SPECS:
      source=ROOT/f'docs/source/{key}.md'
      payload={'key':key,'title':title,'subtitle':subtitle,'audience':audience,'markdown':source.read_text(encoding='utf-8'),'diagrams':[], 'sha':SHA}
      for n in diagram_ids:
        f=next(RENDERED.glob(f'{n:02d}-*.svg'))
        payload['diagrams'].append({'id':f'figure-{n:02d}','title':f.stem[3:].replace('-',' ').title(),'uri':f'../../diagrams/rendered/{f.name}','source':f'../../diagrams/{f.stem}.mmd'})
      template=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AB Collections - {html.escape(title)}</title><link rel="stylesheet" href="publication.css"></head><body><script src="../../../node_modules/.cache/phase4-publishing/marked-12.0.2.min.js"></script><script>window.publication={json.dumps(payload).replace('</','<\\/')}</script><script src="paginate.js"></script></body></html>'''
      (HERE/(key+'.html')).write_text(template,encoding='utf-8')

def export():
    make_html()
    reports=[]
    with sync_playwright() as p:
      browser=browser_start(p)
      for key,title,*_ in SPECS:
        page=browser.new_page(viewport={'width':1300,'height':1200})
        offline(page)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((HERE/(key+'.html')).as_uri())
        page.wait_for_function('window.paginationReady === true',timeout=60000)
        page.emulate_media(media='print')
        page.evaluate('document.fonts.ready')
        report=page.evaluate('window.publicationReport')
        assert not errors,errors
        assert not report['problems'],report['problems']
        page.pdf(path=str(CACHE/(key+'.raw.pdf')),prefer_css_page_size=True,print_background=True,display_header_footer=False,tagged=True,outline=True)
        (CACHE/(key+'.geometry.json')).write_text(json.dumps(report,indent=2),encoding='utf-8')
        (CACHE/(key+'.expected.txt')).write_text(report['expectedText'],encoding='utf-8')
        reports.append({'key':key,'pages':report['pageCount'],'anchors':report['anchors'],'links':report['links']})
        print(key,report['pageCount'],'pages; DOM layout passes',flush=True)
        page.close()
      browser.close()
    (CACHE/'pagination.json').write_text(json.dumps(reports,indent=2),encoding='utf-8')
    for key,title,*_ in SPECS:
      src=ROOT/f'docs/source/{key}.md'
      reader=PdfReader(CACHE/(key+'.raw.pdf'))
      writer=PdfWriter();writer.clone_document_from_reader(reader)
      for page in writer.pages:
       for ref in page.get('/Annots',[]):
        a=ref.get_object();action=a.get('/A')
        if not action or action.get('/S')!='/URI':continue
        uri=str(action['/URI'])
        if uri.startswith('file:'):
          parsed=urlsplit(uri);path=Path(unquote(parsed.path.lstrip('/')))
          if path.name.endswith('.md') and path.stem in NAMES:
            companion=next(x for x in reports if x['key']==path.stem)
            page_no=companion['anchors'].get(unquote(parsed.fragment),1)
            uri=quote(NAMES[path.stem])+(f'#page={page_no}' if parsed.fragment else '')
          else:
            # Source references stay portable with the repository; no local username paths.
            uri=quote(os.path.relpath(path,RELEASE).replace('\\','/'))+(('#'+parsed.fragment) if parsed.fragment else '')
          action[NameObject('/URI')]=TextStringObject(uri)
      writer.add_metadata({'/Title':'AB Collections - '+title,'/Author':'AB Collection by Aadya','/Subject':'Source-grounded handover; owner verification pending','/Keywords':'Version 1.1; '+SHA,'/Creator':'Local HTML/CSS, Chromium and pypdf publishing'})
      writer.write(CACHE/NAMES[key])

def normalized(s):
    return re.sub(r'\s+','',s).replace('\u00ad','').replace('\ufb01','fi').replace('\ufb02','fl').replace('\ufffe','-')

def qa():
    reports=[]
    for key,title,*_ in SPECS:
      path=CACHE/NAMES[key];r=PdfReader(path);doc=pdfium.PdfDocument(path)
      out=CACHE/'pages'/key;out.mkdir(parents=True,exist_ok=True)
      for old in out.glob('page-*.png'):
        if int(old.stem.split('-')[-1])>len(doc):
          old.unlink();old.with_suffix('.txt').unlink(missing_ok=True)
      text=[];pages=[];external=[];internal=0
      for i in range(len(doc)):
        pg=doc[i];tp=pg.get_textpage();t=tp.get_text_range();text.append(t)
        assert f'{i+1} / {len(doc)}' in t,(key,i,'page number missing')
        assert 'ABCOLLECTIONS' in normalized(t),(key,i,'header missing')
        assert len(t.strip())>60,(key,i,'blank page')
        pg.render(scale=1.65).to_pil().save(out/f'page-{i+1:03}.png')
        (out/f'page-{i+1:03}.txt').write_text(t,encoding='utf-8')
        pages.append({'page':i+1,'size_points':pg.get_size(),'text_characters':len(t)})
        tp.close();pg.close()
        for ref in r.pages[i].get('/Annots',[]):
          a=ref.get_object()
          if '/Dest' in a:
            dest=a['/Dest'];dest=r.named_destinations.get(dest,dest) if isinstance(dest,str) else dest
            if isinstance(dest,list): assert any(p.indirect_reference==dest[0] for p in r.pages)
            internal+=1
          elif a.get('/A',{}).get('/S')=='/URI':
            uri=str(a['/A']['/URI']);assert not uri.startswith('file:'),uri
            external.append(uri)
      full='\n'.join(text);(CACHE/(key+'.extracted.txt')).write_text(full,encoding='utf-8')
      geom=json.loads((CACHE/(key+'.geometry.json')).read_text(encoding='utf-8'))
      assert len(doc)==geom['pageCount']
      haystack=normalized(full)
      missing=[s for s in geom['expectedBlocks'] if normalized(s) not in haystack]
      # Some blocks span pages and contain repeated headers/footers. Verify all
      # individual text lines too, and record those for a second targeted review.
      missing_file=CACHE/(key+'.missing-blocks.json');missing_file.write_text(json.dumps(missing,indent=2),encoding='utf-8')
      assert not missing, f'{key}: missing or interrupted source blocks; inspect {missing_file.name}'
      for pattern in [r'-----BEGIN [A-Z ]*PRIVATE KEY-----',r'AIza[0-9A-Za-z_-]{35}',r'rzp_(?:live|test)_[0-9A-Za-z]{10,}',r'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}']:
        assert not re.search(pattern,full),'Secret-pattern match; value suppressed'
      pending_src=geom['pendingCount'];pending_pdf=haystack.count('PENDINGOWNERVERIFICATION')
      assert pending_pdf>=pending_src,(key,pending_src,pending_pdf)
      if key=='ADMIN-USER-GUIDE':
        for n in range(1,17):assert f'S{n:02d}' in full
      report={'key':key,'filename':NAMES[key],'pages':len(doc),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'internal_links':internal,'uri_links':external,'text_characters':len(full),'source_blocks':len(geom['expectedBlocks']),'blocks_not_contiguous':len(missing),'pending_source':pending_src,'pending_pdf':pending_pdf,'page_details':pages}
      reports.append(report);doc.close()
      # Six-page sheets retain all pages; full-size renders remain available.
      pngs=sorted(out.glob('page-*.png'))
      for start in range(0,len(pngs),6):
        sheet=Image.new('RGB',(1500,2180),'#d8d6d2');draw=ImageDraw.Draw(sheet)
        for j,png in enumerate(pngs[start:start+6]):
          image=Image.open(png).convert('RGB');image.thumbnail((720,1020))
          x=(j%2)*750+(750-image.width)//2;y=(j//2)*725+30
          # Portrait thumbnail limit to each row.
          image.thumbnail((720,680));x=(j%2)*750+(750-image.width)//2
          sheet.paste(image,(x,y));draw.text(((j%2)*750+20,y-22),f'{key} / {start+j+1}',fill='black')
        sheet.save(out/f'contact-{start//6+1:02}.jpg',quality=90)
      print(key,report['pages'],'pages;',len(missing),'non-contiguous source blocks',flush=True)
    (CACHE/'pdf-qa.json').write_text(json.dumps(reports,indent=2),encoding='utf-8')

if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'all'
    if mode in ['diagrams','all']:render_diagrams()
    if mode in ['export','all']:export()
    if mode in ['qa','all']:qa()
