"""Local-only publishing proof. Run from repository root; no app/service access.

Requires the existing Python Playwright package and installed Chrome. PDFium is
used for export QA from an ignored cache, not an application dependency.
"""
from pathlib import Path
import hashlib
import json
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PLANNING = ROOT / 'docs/planning'
OUTPUT = ROOT / 'docs/releases/PDF-PROOF-SAMPLE.pdf'
CACHE = ROOT / 'node_modules/.cache/pdf-proof-qa'
CACHE.mkdir(parents=True, exist_ok=True)
assert not OUTPUT.exists(), 'Refusing to overwrite an existing PDF'

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        headless=True, args=['--disable-background-networking'],
    )
    page = browser.new_page(viewport={'width': 1000, 'height': 1200})
    # No website, external image, font or service request is needed for this proof.
    page.route('http://**/*', lambda route: route.abort())
    page.route('https://**/*', lambda route: route.abort())
    page.goto((PLANNING / 'PDF-PROOF-SAMPLE.html').as_uri())
    page.emulate_media(media='print')
    page.evaluate('document.fonts.ready')
    geometry = page.evaluate('''() => [...document.querySelectorAll('.page')].map(p => {
      const r=p.getBoundingClientRect(),c=p.querySelector('.content').getBoundingClientRect(),f=p.querySelector('footer').getBoundingClientRect();
      return {width:r.width,height:r.height,contentBottom:c.bottom-r.top,footerTop:f.top-r.top,
        horizontalOverflow:p.scrollWidth>p.clientWidth,
        clippedElements:[...p.querySelectorAll('td,th,p,h1,h2,h3')].filter(e=>e.scrollWidth>e.clientWidth+1).length};
    })''')
    assert len(geometry) == 3
    for g in geometry:
        assert not g['horizontalOverflow'] and not g['clippedElements'], g
        assert g['contentBottom'] < g['footerTop'] - 10, g
    assert page.locator('a[href^="#"]').count() >= 4
    for anchor in page.locator('a[href^="#"]').all():
        assert page.locator(anchor.get_attribute('href')).count() == 1
    page.pdf(path=str(OUTPUT), prefer_css_page_size=True, print_background=True,
             display_header_footer=False, tagged=True, outline=True)
    browser.close()

sys.path.insert(0, str(ROOT / 'node_modules/.cache/pdf-proof-tools'))
import pypdfium2 as pdfium
import pypdfium2.raw as raw
import ctypes

document = pdfium.PdfDocument(OUTPUT)
assert len(document) == 3, f'Expected 3 pages, found {len(document)}'
pages = []
uri_links = []
internal_links = 0
for i in range(len(document)):
    pdf_page = document[i]
    width, height = pdf_page.get_size()
    assert abs(width - 595.28) < 2 and abs(height - 841.89) < 2
    text_page = pdf_page.get_textpage()
    text = text_page.get_text_range()
    assert 'AB COLLECTIONS' in text and f'{i+1} / 3' in text, text[-300:]
    assert len(text.strip()) > 300
    assert 'PRIVATE KEY' not in text and 'rzp_live_' not in text
    pdf_page.render(scale=1.6).to_pil().save(CACHE / f'page-{i+1}.png')
    (CACHE / f'page-{i+1}.txt').write_text(text, encoding='utf-8')
    position = ctypes.c_int(0)
    annotation = raw.FPDF_LINK()
    while raw.FPDFLink_Enumerate(pdf_page.raw, ctypes.byref(position), ctypes.byref(annotation)):
        destination = raw.FPDFLink_GetDest(document.raw, annotation)
        action = raw.FPDFLink_GetAction(annotation)
        if destination:
            target = raw.FPDFDest_GetDestPageIndex(document.raw, destination)
            assert 0 <= target < 3
            internal_links += 1
        if action:
            needed = raw.FPDFAction_GetURIPath(document.raw, action, None, 0)
            if needed:
                buffer = ctypes.create_string_buffer(needed)
                raw.FPDFAction_GetURIPath(document.raw, action, buffer, needed)
                uri_links.append(buffer.value.decode('utf-8'))
    pages.append({'page': i+1, 'size_points': [width, height], 'text_characters': len(text)})
    text_page.close()
    pdf_page.close()
document.close()
assert internal_links >= 4, internal_links
assert uri_links == ['https://github.com/boutiquemiyapur/boutique'], uri_links
report = {
    'page_count': 3, 'page_geometry': geometry, 'pdf_pages': pages,
    'internal_link_annotations': internal_links, 'external_link_annotations': uri_links,
    'sha256': hashlib.sha256(OUTPUT.read_bytes()).hexdigest(),
    'pdf_bytes': OUTPUT.stat().st_size,
    'network_requests': 'External HTTP(S) blocked during generation; link target not fetched',
    'visual_review': 'Required separately against rendered PDF PNGs before delivery',
}
(CACHE / 'verification.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
