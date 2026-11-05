"""Offline release and staged-file checks; no application imports or mutations."""
from pathlib import Path
import hashlib, json, re, subprocess, sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[3]
sys.path[:0] = [str(ROOT/'node_modules/.cache/phase4-publishing/tools'),
               str(ROOT/'node_modules/.cache/pdf-proof-tools')]
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image

def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def git(*args): return subprocess.check_output(['git',*args],cwd=ROOT)
def check():
    release=ROOT/'docs/releases/final'
    manifest=json.loads((release/'RELEASE-MANIFEST.json').read_text())
    versions={'TECHNICAL-ARCHITECTURE':'1.1','DEVELOPER-OPERATIONS':'1.1',
              'ADMIN-USER-GUIDE':'1.3','SERVICE-OWNERSHIP-HANDOVER':'1.3'}
    assert len(manifest['pdfs'])==4 and manifest['total_pages']==142
    count=0; uri_count=0
    patterns=[r'-----BEGIN [A-Z ]*PRIVATE KEY-----',r'AIza[0-9A-Za-z_-]{35}',
              r'rzp_(?:live|test)_[A-Za-z0-9]{10,}',r'gh[pousr]_[A-Za-z0-9]{30,}',
              r'github_pat_[A-Za-z0-9_]{30,}',
              r'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}',
              r'https?://[^/\s]+@']
    def screen(text):
        assert not any(re.search(pattern,text) for pattern in patterns), 'Credential-pattern match; value suppressed'
    for spec in manifest['pdfs']:
        path=release/spec['filename'];assert sha(path)==spec['sha256']
        reader=PdfReader(path);render=pdfium.PdfDocument(str(path))
        assert len(reader.pages)==len(render)==spec['pages']
        assert versions[spec['key']] in str(reader.metadata)
        assert not reader.attachments
        texts=[]
        for page in reader.pages:
            text=page.extract_text();assert text.strip();texts.append(text);screen(text)
            for ref in page.get('/Annots',[]):
                action=ref.get_object().get('/A')
                if not action or action.get('/S')!='/URI':continue
                uri=str(action['/URI']);screen(uri);parts=urlsplit(uri);uri_count+=1
                assert parts.scheme not in ('file',), 'Nonportable file URI'
                if not parts.scheme:
                    target=release/unquote(parts.path);assert target.exists(),uri
                    if parts.fragment.startswith('page='):
                        assert 1<=int(parts.fragment[5:])<=len(PdfReader(target).pages)
        if spec['key']=='SERVICE-OWNERSHIP-HANDOVER':
            assert 'Not yet decided' not in ''.join(texts)
            statement=manifest['ownership_scope_update']['scope_statement']
            assert re.sub(r'\s+','',statement) in re.sub(r'\s+','',''.join(texts))
        for i in range(len(render)):
            page=render[i];bitmap=page.render(scale=.35);assert bitmap.width>0;bitmap.close();page.close()
        render.close();count+=len(reader.pages)
        assert sha(ROOT/f'docs/source/{spec["key"]}.md')==manifest['source_hashes'][f'docs/source/{spec["key"]}.md']
    assert len(list((ROOT/'docs/diagrams').glob('*.mmd')))==12
    for src in (ROOT/'docs/diagrams').glob('*.mmd'):
        assert sha(src)==manifest['source_hashes'][src.relative_to(ROOT).as_posix()]
        for ext in ['svg','png']:assert (src.parent/'rendered'/src.with_suffix('.'+ext).name).is_file()
    images=json.loads((ROOT/'docs/planning/publishing/ADMIN-SCREENSHOT-MANIFEST-v1.2.json').read_text())
    assert len(images)==16 and sum(i['redacted'] for i in images)==6
    for item in images:
        path=ROOT/item['published'];assert sha(path)==item['published_sha256'];Image.open(path).verify()
    names=[p.decode() for p in git('diff','--cached','--name-only','-z').split(b'\0') if p]
    staged=bool(names)
    if not staged:
        names=[p.decode() for p in git('ls-tree','-r','--name-only','-z','HEAD','--','docs').split(b'\0') if p]
    assert names and all(p.startswith('docs/') for p in names), 'Staged non-documentation file'
    assert not any('__pycache__' in p or p.endswith('.pyc') for p in names)
    assert not any(re.match(r'docs/screenshots/admin/[^/]+\.png$',p) for p in names),'Raw screenshot staged'
    for path in names:
        data=git('show',(':' if staged else 'HEAD:')+path)
        assert data==(ROOT/path).read_bytes(), 'Staged bytes differ from reviewed local asset: '+path
        if Path(path).suffix in {'.md','.html','.css','.js','.py','.json','.mmd','.svg'}:
            screen(data.decode('utf-8'))
    required=[f'docs/source/{key}.md' for key in versions]
    required += [f'docs/releases/final/{s["filename"]}' for s in manifest['pdfs']]
    required += [i['published'] for i in images]
    assert set(required)<=set(names), 'Required release asset missing from staged changes'
    assert not git('diff','--name-only','--','.',':!docs').strip(), 'Application diff present'
    print(json.dumps({'result':'PASS','pdfs':4,'pages':count,'uri_annotations':uri_count,
        'diagrams':12,'safe_screenshots':16,'redacted_screenshots':6,'staged_documentation_files':len(names),
        'checked_revision':'index' if staged else 'HEAD',
        'ownership_version':'1.3','secret_pattern_screening':'PASS','network_requests':0},indent=2))

if __name__=='__main__':check()
