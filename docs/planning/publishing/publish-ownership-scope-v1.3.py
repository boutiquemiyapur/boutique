"""Ownership-only scope clarification, export and QA using existing publishing tools."""
from pathlib import Path
import collections, hashlib, importlib.util, json, re, sys
from urllib.parse import unquote, urlsplit

HERE=Path(__file__).parent.resolve();ROOT=HERE.parents[2]
CACHE=ROOT/'node_modules/.cache/ownership-scope-v1.3'
STATEMENT=('Not included in the current project scope. The client has not requested '
    'or agreed to a backup and recovery service. This can be considered '
    'separately if required in the future.')
SHORT='Not included in the current project scope'
KEY='SERVICE-OWNERSHIP-HANDOVER'

def prepare_sources():
    path=ROOT/f'docs/source/{KEY}.md';t=path.read_text(encoding='utf-8')
    assert '1.2 published owner-confirmed edition' in t
    t=t.replace('1.2 published owner-confirmed edition','1.3 published scope-clarified edition',1)
    t=t.replace('Ownership PDF is version 1.2','Ownership PDF is version 1.3').replace('synchronized version 1.2 PDF','synchronized version 1.3 PDF')
    t=t.replace('Not yet decided',SHORT)
    start=t.index('## 12. Backup recovery and continuity')
    end=t.index('### 12.2 Proposed recovery rehearsal',start)
    table='''## 12. Backup recovery and continuity

> '''+STATEMENT+'''

This owner-confirmed scope clarification supersedes the earlier undecided responsibility wording. No backup/recovery service, schedule, retention commitment, recovery target or restore rehearsal is included in the current project deliverables. Pavan's maintenance and technical-support responsibility does not include such a service by implication. This statement does not claim that provider backup features are absent, enabled or tested, and does not remove ordinary service-account access/security or code-rollback questions from the handover.

### 12.1 Backup responsibility register

The following is a future discussion register, not outstanding work required under the current project scope. Decide coverage, responsibilities, tools and terms only if a separate service is requested and agreed.

| Asset | Topics for a separately agreed future service | Current project status |
|---|---|---|
| Firestore canonical/legacy records and trusted ledgers | Backup/PITR/export, coverage, schedule, retention, protected destination and restoration roles | Not included in the current project scope |
| Firebase Auth and access roles | Supported identity export/restoration and secure custody | Not included in the current project scope |
| Cloudinary media | Backup/export, image URLs/references, rights and retention | Not included in the current project scope |
| Git source and documentation | Additional archive/mirror and restoration process | Not included in the current project scope |
| Vercel deployed artifact/configuration | Backup-service coverage and configuration restoration; ordinary code rollback remains a separate technical topic | Not included in the current project scope |
| DNS/domain | Backup-service zone/history coverage and restoration; ordinary registrar access remains a separate handover topic | Not included in the current project scope |
| Merchant payment/refund evidence | Recovery-service evidence retention/reconciliation; existing financial safeguards remain applicable | Not included in the current project scope |
| Scheduler and monitoring | Backup-service job/configuration restoration and alert routing | Not included in the current project scope |

Any future service would need separately agreed acceptable data loss (RPO), downtime (RTO), test frequency, restore permissions and approver. None is committed here. An orders CSV is a filtered reporting export, not a complete backup. An expiresAt field does not prove an enabled TTL policy. Sources: [CSV export](../../src/utils/orderReporting.ts), [trusted records](../../server/payments/service.ts), [indexes](../../firestore.indexes.json).

'''
    t=t[:start]+table+t[end:]
    t=t.replace('**Purpose:** Demonstrate a recoverable handover before an incident. **Prerequisites:** Owner approval, actual backup tools/permissions, isolated destination and no connection to LIVE financial jobs.',
        '**Future reference only - outside current project scope.** The procedure below would apply only if a backup and recovery service is separately requested and agreed. It is not a current deliverable or authorization to act. **Prerequisites:** Separate scope approval, actual backup tools/permissions, isolated destination and no connection to LIVE financial jobs.')
    t=t.replace('- [ ] Backup/recovery process rehearsed or its absence explicitly accepted as a risk.',
        '- [x] Backup and recovery service is expressly not included in the current project scope; the client has not requested or agreed to it. Future consideration requires a separate request/agreement; no restore rehearsal is claimed.')
    t=t.replace('backup/restore responsibilities are known','backup/recovery scope exclusion is recorded; technical account-access questions remain separate')
    t=t.replace('backup subscriptions/coverage PENDING OWNER VERIFICATION','no backup/recovery service subscription or coverage is committed')
    t=t.replace('no recovery rehearsal certified','no recovery rehearsal included or certified')
    path.write_text(t,encoding='utf-8')

    path=HERE/'OWNER-VERIFICATION-CHECKLIST.md';t=path.read_text(encoding='utf-8')
    t=t.replace('Not yet decided',SHORT)
    # These rows concern the excluded backup service itself. Mixed account
    # security, legal retention, code rollback and IAM rows remain open.
    excluded={'OV-050','OV-089','OV-090','OV-091','OV-092','OV-096','OV-097','OV-098','OV-140'}
    lines=[]
    for line in t.splitlines():
        if line.startswith('| OC-10 |'):
            c=line.split('|');c[3]=' '+STATEMENT+' ';line='|'.join(c)
        match=re.match(r'\| (OV-\d{3}|ADD-\d{2}) \|',line)
        if match:
            ident=match.group(1);c=line.split('|')
            if ident in excluded:
                c[3]=' [x] **OUT OF SCOPE** '
                c[5]=' '+STATEMENT+' Owner-confirmed scope clarification, 2026-11-05 (OC-10). No backup/restore implementation or rehearsal is claimed. '
            else:
                c[5]=c[5].replace('This does not decide backup/recovery responsibility.',
                    'Backup and recovery service is not included in the current project scope (OC-10).')
                c[5]=c[5].replace('The specific technical evidence requested here remains ACTION REQUIRED.',
                    'Non-backup account/security/rollback or financial-retention details in this question remain ACTION REQUIRED; the excluded backup service is not a required project action.')
                if ident in {'OV-029','OV-031','OV-063','OV-093','OV-094','OV-095','OV-106','OV-137','OV-139'}:
                    c[5]='Backup and recovery service is not included in the current project scope (OC-10). Any ordinary account recovery, security, legal retention, media deletion/rights, code rollback or hosted-review details also requested by this compound question remain unconfirmed; this row does not require a backup-service implementation.'
            line='|'.join(c)
        lines.append(line)
    t='\n'.join(lines)+'\n'
    t=t.replace('Backup and recovery responsibility remains **'+SHORT+'**.',
        'Backup and recovery service is confirmed **not included in the current project scope**, not an undecided responsibility.')
    # Replace the earlier exact row-count summary with current explicit statuses.
    rows=[x for x in t.splitlines() if re.match(r'\| (OV-\d{3}|ADD-\d{2}) \|',x)]
    counts=collections.Counter(re.search(r'\*\*(CONFIRMED|PARTIALLY CONFIRMED|ACTION REQUIRED|OUT OF SCOPE)\*\*',x).group(1) for x in rows)
    t=re.sub(r'Per-question results: .*?\. A partial row is not fully closed\.',
        'Per-question results: '+', '.join(f'**{n} {s}**' for s,n in counts.items())+'. A partial row is not fully closed. OUT OF SCOPE records an exclusion, not a completed technical test.',t)
    t+='\n## Backup and recovery scope clarification - 5 November 2026\n\n'+STATEMENT+'\n\nThis is the owner\'s current instruction and supersedes the prior undecided answer in OC-10. Backup-only rows are marked OUT OF SCOPE; compound questions about ordinary account access/security, code rollback, financial retention or other unprovided settings remain open only for those separate parts. Pavan\'s maintenance/support role does not imply a backup/recovery service. The Admin v1.3 PDF is intentionally unchanged and retains the earlier wording; current Ownership v1.3 and the release README govern this updated service scope.\n'
    path.write_text(t,encoding='utf-8')
    print('Updated Ownership source and owner checklist; excluded backup-only questions:',len(excluded),dict(counts))

def pipeline():
    spec=importlib.util.spec_from_file_location('sync',HERE/'publish-owner-admin-sync.py')
    mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
    mod.CACHE=CACHE;mod.pub.CACHE=CACHE;mod.VERSIONS={KEY:'1.3'}
    mod.pub.SPECS=[s for s in mod.pub.SPECS if s[0]==KEY]
    def paginator():
        s=(HERE/'paginate-owner-admin-sync.js').read_text(encoding='utf-8')
        s=s.replace('Backup and recovery responsibility: Not yet decided.','Backup and recovery service: '+STATEMENT)
        (HERE/'paginate-ownership-scope-v1.3.js').write_text(s,encoding='utf-8')
    # Reuse the exporter without changing the earlier synchronized publisher.
    # Override its template's JS reference through the generated HTML after the
    # original export is avoided below, keeping both other volumes untouched.
    paginator()
    pub=mod.pub
    payload={'key':KEY,'title':'Service Access & Ownership Handover','subtitle':'Access, responsibility and continuity checklist',
        'audience':'Client owner / receiving maintainer','sha':pub.SHA,'version':'1.3','diagrams':[],
        'markdown':(ROOT/f'docs/source/{KEY}.md').read_text(encoding='utf-8')}
    html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AB Collections - Ownership v1.3</title><link rel="stylesheet" href="publication-owner-admin-sync.css"></head><body><script src="../../../node_modules/.cache/phase4-publishing/marked-12.0.2.min.js"></script><script>window.publication='+json.dumps(payload).replace('</','<\\/')+'</script><script src="paginate-ownership-scope-v1.3.js"></script></body></html>'
    target=HERE/(KEY+'-v1.3.html');target.write_text(html,encoding='utf-8')
    with pub.sync_playwright() as p:
        browser=pub.browser_start(p);page=browser.new_page(viewport={'width':1600,'height':1200});pub.offline(page)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(target.as_uri())
        page.wait_for_function('window.paginationReady===true',timeout=60000);page.emulate_media(media='print')
        report=page.evaluate('window.publicationReport');assert not errors and not report['problems'],(errors,report['problems'])
        page.pdf(path=str(CACHE/(KEY+'.raw.pdf')),prefer_css_page_size=True,print_background=True,display_header_footer=False,tagged=True,outline=True)
        (CACHE/(KEY+'.geometry.json')).write_text(json.dumps(report,indent=2),encoding='utf-8');browser.close()
    # Current companion anchor maps; no companion PDF is regenerated.
    reports=json.loads((ROOT/'node_modules/.cache/phase4-publishing/pagination.json').read_text())
    reports=[r for r in reports if r['key']!=KEY]+[{'key':KEY,**report}]
    adminmap=json.loads((ROOT/'node_modules/.cache/ownership-admin-sync/ADMIN-USER-GUIDE.geometry.json').read_text())
    reports=[r for r in reports if r['key']!='ADMIN-USER-GUIDE']+[{'key':'ADMIN-USER-GUIDE',**adminmap}]
    reader=pub.PdfReader(CACHE/(KEY+'.raw.pdf'));writer=pub.PdfWriter();writer.clone_document_from_reader(reader)
    import os
    from urllib.parse import quote
    for page in writer.pages:
        for ref in page.get('/Annots',[]):
            action=ref.get_object().get('/A')
            if not action or action.get('/S')!='/URI':continue
            uri=str(action['/URI'])
            if uri.startswith('file:'):
                parts=urlsplit(uri);path=Path(unquote(parts.path.lstrip('/')))
                if path.suffix=='.md' and path.stem in pub.NAMES:
                    companion=next(r for r in reports if r['key']==path.stem)
                    if parts.fragment:assert unquote(parts.fragment) in companion['anchors']
                    uri=quote(pub.NAMES[path.stem])+(f'#page={companion["anchors"][unquote(parts.fragment)]}' if parts.fragment else '')
                else:uri=quote(os.path.relpath(path,pub.RELEASE).replace('\\','/'))+(('#'+parts.fragment) if parts.fragment else '')
                action[pub.NameObject('/URI')]=pub.TextStringObject(uri)
    writer.add_metadata({'/Title':'AB Collections - Service Access & Ownership Handover','/Author':'AB Collection by Aadya',
        '/Subject':'Version 1.3; backup and recovery outside current project scope','/Keywords':'Version 1.3; '+pub.SHA,'/Creator':'Local HTML/CSS, Chromium and pypdf publishing'})
    writer.write(CACHE/pub.NAMES[KEY]);pub.qa()
    q=json.loads((CACHE/'pdf-qa.json').read_text())[0];r=pub.PdfReader(CACHE/q['filename'])
    text=(CACHE/(KEY+'.extracted.txt')).read_text(encoding='utf-8')
    assert pub.normalized(STATEMENT) in pub.normalized(text)
    assert 'Not yet decided' not in text
    assert not any(len(p.images) for p in r.pages) and not r.attachments
    for uri in q['uri_links']:
        p=urlsplit(uri)
        if not p.scheme:
            dest=pub.RELEASE/unquote(p.path);assert dest.exists(),uri
            if p.fragment.startswith('page='):assert int(p.fragment[5:])<=len(pub.PdfReader(dest).pages)
            elif p.fragment and dest.suffix=='.md':
                anchors={''.join(c for c in re.sub(r'^#+\s*','',line).lower() if c.isalnum() or c in '_- ').replace(' ','-') for line in dest.read_text(encoding='utf-8').splitlines() if line.startswith('#')}
                assert unquote(p.fragment) in anchors,uri
        assert not re.search(r'://[^/]+@',uri)
    print('Ownership v1.3 exported:',q['pages'],'pages; exact scope wording, source completeness, local links and metadata pass.')

if __name__=='__main__':
    if '--prepare' in sys.argv:prepare_sources()
    else:pipeline()
