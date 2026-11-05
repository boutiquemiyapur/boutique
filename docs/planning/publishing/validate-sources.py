"""Source/link/safety validation for the Phase 4 publication; no app execution."""
from pathlib import Path
import hashlib, json, re, subprocess
import requests

ROOT=Path(__file__).resolve().parents[3]
CACHE=ROOT/'node_modules/.cache/phase4-publishing'
files=list((ROOT/'docs/source').glob('*.md'))+[ROOT/'docs/planning/PHASE-1-EVIDENCE-AUDIT.md',ROOT/'docs/planning/DOCUMENTATION-PLAN.md']
links=[];errors=[];externals=set();pending={}
for p in files:
    text=p.read_text(encoding='utf-8')
    pending[p.relative_to(ROOT).as_posix()]=text.count('PENDING OWNER VERIFICATION')
    externals.update(re.findall(r'https?://[^\s)<>`"\]]+',text))
    for label,target in re.findall(r'\[([^\]]+)\]\(([^)]+)\)',text):
        if target.startswith(('http:','https:')):externals.add(target);continue
        dest,_,frag=target.partition('#');q=(p.parent/dest).resolve() if dest else p
        if not q.exists():errors.append(p.name+': '+target)
        elif frag:
            if re.fullmatch('L[0-9]+',frag):
                if int(frag[1:])>len(q.read_text(encoding='utf-8').splitlines()):errors.append('Invalid line '+target)
            elif q.suffix=='.md':
                headings=re.findall(r'^#{1,6}\s+(.+)$',q.read_text(encoding='utf-8'),re.M)
                if frag not in [re.sub(r'[^\w\- ]','',h.lower()).replace(' ','-') for h in headings]:errors.append('Invalid heading '+target)
        links.append({'source':p.relative_to(ROOT).as_posix(),'target':target})
    for pattern in [r'-----BEGIN [A-Z ]*PRIVATE KEY-----',r'AIza[0-9A-Za-z_-]{35}',r'rzp_(?:live|test)_[0-9A-Za-z]{10,}',r'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}']:
        assert not re.search(pattern,text),'Secret-pattern match; value suppressed'
source_refs=0
for p in (ROOT/'docs/diagrams').glob('*.mmd'):
    for ref in re.findall(r'^%% Source: (.+)$',p.read_text(encoding='utf-8'),re.M):
        assert (ROOT/ref).is_file(),ref
        source_refs+=1
admin=(ROOT/'docs/source/ADMIN-USER-GUIDE.md').read_text(encoding='utf-8')
placeholders=re.findall(r'^\| (S\d\d) \|',admin,re.M);assert len(placeholders)==16
external_checks=[]
for url in sorted(externals):
    assert url.startswith('https://github.com/'),'Unexpected external target; review before request'
    try:
        response=requests.head(url,allow_redirects=True,timeout=20)
        external_checks.append({'url':url,'status':response.status_code,'final_url':response.url,'scope':'Unauthenticated read-only HEAD; no ownership/access proof'})
    except requests.RequestException as error:
        external_checks.append({'url':url,'status':'UNVERIFIED','reason':type(error).__name__})
assert not errors,errors
baseline=json.loads((CACHE/'baseline.json').read_text());changes=[]
for name,digest in baseline['docs'].items():
    if hashlib.sha256((ROOT/name).read_bytes()).hexdigest()!=digest:changes.append(name.replace('\\','/'))
for name,digest in baseline['tracked'].items():
    assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==digest,'Tracked source changed: '+name
assert hashlib.sha256(subprocess.check_output(['git','diff','--cached','--binary'],cwd=ROOT)).hexdigest()==baseline['staged'],'Staging changed'
for name in changes:
    assert name.startswith('docs/source/') or name in ['docs/diagrams/04-payment.mmd','docs/diagrams/08-refund.mmd'],name
report={'checked_markdown_files':len(files),'local_links':len(links),'diagram_source_references':source_refs,'errors':errors,'external_checks':external_checks,'pending_labels':pending,'screenshot_placeholders':placeholders,'permitted_document_updates':changes,'application_and_index_preserved':True,'links':links}
(CACHE/'source-review.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({key:value for key,value in report.items() if key!='links'},indent=2))
