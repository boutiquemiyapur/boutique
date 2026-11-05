/* Explicit pagination keeps rows/code fragments intact and verifies geometry. */
(async () => {
const data=window.publication;
await document.fonts.ready;
const source=document.createElement('article');source.innerHTML=marked.parse(data.markdown,{gfm:true});
const slug=s=>s.toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu,'').replace(/ /g,'-');
source.querySelectorAll('h1,h2,h3,h4').forEach(h=>h.id=slug(h.textContent));
// Resolve links against the editable Markdown, not the supporting HTML directory.
const sourceBase=new URL('../../source/'+data.key+'.md',location.href);
source.querySelectorAll('a').forEach(a=>{const h=a.getAttribute('href');if(h&&!h.startsWith('#'))a.href=new URL(h,sourceBase).href;});
source.querySelectorAll('img').forEach(img=>img.src=new URL(img.getAttribute('src'),sourceBase).href);
await Promise.all([...source.querySelectorAll('img')].map(img=>img.decode()));
source.querySelectorAll('p').forEach(p=>{
 if(/^(Sources?:|Editable diagram:|Editable sequence:|Editable map:|Editable decision flow:)/.test(p.textContent))p.classList.add('source-note');
 if(/^Safety:/.test(p.textContent))p.classList.add('safety');
});
source.querySelectorAll('table').forEach((t,i)=>{if(i===0)t.classList.add('metadata');});
const walker=document.createTreeWalker(source,NodeFilter.SHOW_TEXT);const pending=[];let text;
while(text=walker.nextNode())if(text.textContent.includes('PENDING OWNER VERIFICATION'))pending.push(text);
pending.forEach(t=>{const f=document.createDocumentFragment();t.textContent.split('PENDING OWNER VERIFICATION').forEach((s,i)=>{if(i){const b=document.createElement('span');b.className='pending';b.textContent='PENDING OWNER VERIFICATION';f.append(b);}f.append(document.createTextNode(s));});t.replaceWith(f);});
const expectedText=source.textContent;
const pendingCount=(data.markdown.match(/PENDING OWNER VERIFICATION/g)||[]).length;
const expectedBlocks=[...source.querySelectorAll('p,th,td,li,h2,h3,h4,figcaption')].filter(e=>!e.querySelector('p,table,li')).map(e=>e.textContent.trim()).filter(Boolean);
source.querySelectorAll('pre').forEach(e=>expectedBlocks.push(...e.textContent.split('\n').filter(s=>s.trim())));
let page,content;const pages=[];const chapters=[];const problems=[];
function newPage(extra=''){
 page=document.createElement('section');page.className='page '+extra;
 page.innerHTML=`<header><span class="brand">AB COLLECTIONS</span><span class="running-title">${data.title}</span></header><main class="content"></main><footer><span>v${data.version} / Source ${data.sha.slice(0,7)} / Technical items open</span><span class="number"></span></footer>`;
 document.body.append(page);content=page.querySelector('.content');pages.push(page);return page;
}
function fits(){return content.scrollHeight<=content.clientHeight+1;}
function moveHeadings(){const moved=[];while(content.lastElementChild?.matches('h2,h3,h4'))moved.unshift(content.lastElementChild),content.lastElementChild.remove();return moved;}
function place(node){
 content.append(node);
 if(!fits()){
  if(node.matches('p.source-note')){const old=content.getAttribute('style');content.style.fontSize='9.8pt';content.style.lineHeight='1.38';if(fits())return;if(old===null)content.removeAttribute('style');else content.setAttribute('style',old);}
  node.remove();const held=moveHeadings();newPage();held.forEach(n=>content.append(n));content.append(node);
  if(!fits())problems.push('Oversize '+node.tagName+': '+node.textContent.slice(0,100));
 }
}
newPage('cover');
content.innerHTML=`<p class="kicker">AB Collection by Aadya / Developer handover</p><h1>${data.title.replace(' & ',' &amp; ')}</h1><p class="subtitle">${data.subtitle}</p><div class="cover-meta"><b>Edition</b><span>${data.version} / Owner-confirmed publication</span><b>Published</b><span>5 November 2026 / Asia/Calcutta</span><b>Audience</b><span>${data.audience}</span><b>Source commit</b><span><code>${data.sha}</code></span><b>Project</b><span>AB Collection by Aadya</span><b>Repository</b><span><a href="https://github.com/boutiquemiyapur/boutique">Project source / access subject to repository permissions</a></span></div><div class="notice"><strong>Verification boundary</strong><br>The owner confirms client service ownership, recurring billing, exclusive store admin control, completed account handover, website acceptance and actual Production origin of all sixteen screenshots. Pavan is responsible for future maintenance and technical support. Backup and recovery service: Not included in the current project scope. The client has not requested or agreed to a backup and recovery service. This can be considered separately if required in the future. Remaining PENDING OWNER VERIFICATION items require technical evidence. Owner statements are distinct from independent hosted or recovery tests.</div><p class="source-note">Keep this volume with the editable Markdown, diagram sources and the other three handover volumes. Procedures requiring operational authorization are instructions for an approved operator, not actions carried out by publication.</p>`;
const tocPage=newPage('toc-page');content.innerHTML='<h2 id="publication-contents">Contents</h2><p class="toc-subtitle">Select a chapter to navigate. Page references include this volume’s cover.</p><div id="publication-toc"></div>';
const toc=content.querySelector('#publication-toc');chapters.push({id:'document-control',title:'Document control and reading guide'});
newPage();content.innerHTML='<h2 id="document-control">Document control and reading guide</h2>';
let skipToc=false;
for(const original of [...source.children]){
 if(page.classList.contains('screenshot-page')&&!original.matches('figure.admin-screenshot,h2'))newPage();
 if(original.matches('figure.admin-screenshot')){
  const heading=original.querySelector('h3');const image=original.querySelector('img');const caption=original.querySelector('figcaption');
  newPage('figure-page a3landscape screenshot-page');
  const h=document.createElement('h2');h.id=original.id;h.textContent=heading.textContent;content.append(h);
  const wrap=document.createElement('div');wrap.className='figure-wrap';wrap.append(image);content.append(wrap);
  const cap=document.createElement('p');cap.className='caption';cap.textContent=caption.textContent;content.append(cap);
  continue;
 }

 if(original.tagName==='H1')continue;
 if(original.tagName==='H2'&&original.textContent==='Contents'){skipToc=true;continue;}
 if(skipToc&&original.tagName!=='H2')continue;
 if(skipToc)skipToc=false;
 if(original.tagName==='H2'){
  if(content.children.length && ![...content.children].every(e=>e.classList.contains('source-note')))newPage();
  chapters.push({id:original.id,title:original.textContent});
  content.append(original);continue;
 }
 if(original.matches('h3,h4')){
  const remaining=content.clientHeight-(content.lastElementChild?.getBoundingClientRect().bottom-content.getBoundingClientRect().top||0);
  if(remaining<180)newPage();place(original);continue;
 }
 if(original.tagName==='TABLE'){
  const rows=[...original.querySelectorAll('tbody>tr')];let table;
  const begin=()=>{table=original.cloneNode(false);const head=original.querySelector('thead');if(head)table.append(head.cloneNode(true));table.append(document.createElement('tbody'));content.append(table);};
  begin();
  for(const row of rows){
   table.tBodies[0].append(row);
   if(!fits()){
    row.remove();if(!table.tBodies[0].children.length)table.remove();
    const held=moveHeadings();newPage();held.forEach(n=>content.append(n));
    const c=document.createElement('p');c.className='continued';c.textContent='Reference table / continued';content.append(c);begin();table.tBodies[0].append(row);
    if(!fits())problems.push('Oversize table row: '+row.textContent.slice(0,80));
   }
  }
  continue;
 }
 if(original.matches('ol,ul')){
  let num=Number(original.getAttribute('start')||1);
  for(const li of [...original.children]){const list=original.cloneNode(false);if(original.tagName==='OL')list.start=num++;list.append(li);place(list);}continue;
 }
 if(original.tagName==='PRE'){
  const lines=original.textContent.split('\n');let pre=document.createElement('pre'),code=document.createElement('code');pre.append(code);content.append(pre);
  for(const line of lines){const prior=code.textContent;code.textContent+=line+'\n';if(!fits()){
   code.textContent=prior;if(!prior)pre.remove();newPage();const c=document.createElement('p');c.className='continued';c.textContent='Code example / continued';content.append(c);pre=document.createElement('pre');code=document.createElement('code');code.textContent=line+'\n';pre.append(code);content.append(pre);if(!fits())problems.push('Oversize code line');
  }}continue;
 }
 place(original);
}
// High-resolution SVG appendix: complete editable graph, no substitute artwork.
for(const diagram of data.diagrams){
 const img=new Image();img.src=diagram.uri;await img.decode();
 // Select a technical foldout rather than shrink dense labels below ~8.5 pt.
 const formats=[['',658,820],['landscape',994,500],['a3portrait',986,1280],['a3landscape',1450,820],['a2landscape',2109,1280]];
 const format=formats.find(([cls,w,h])=>Math.min(w/img.naturalWidth,h/img.naturalHeight)>=.71)||formats.at(-1);
 newPage('figure-page '+format[0]);
 const h=document.createElement('h2');h.id=diagram.id;h.textContent='Diagram '+diagram.id.slice(-2)+' / '+diagram.title;content.append(h);chapters.push({id:h.id,title:h.textContent});
 const wrap=document.createElement('div');wrap.className='figure-wrap';wrap.append(img);content.append(wrap);
 const caption=document.createElement('p');caption.className='caption';caption.innerHTML='Source-defined workflow / not verified Production configuration. Logical relationships do not imply enforced database foreign keys.<br>Editable source: <a href="'+new URL(diagram.source,location.href).href+'">'+diagram.source.replace('../../','docs/')+'</a>';content.append(caption);
}
// Diagram source links inside this volume jump to their rendered figures.
document.querySelectorAll('a[href*="/diagrams/"]').forEach(a=>{const m=a.href.match(/\/(\d\d)-[^/]+\.mmd/);if(m&&!a.closest('.caption')&&document.getElementById('figure-'+m[1]))a.setAttribute('href','#figure-'+m[1]);});
let anchors={};
pages.forEach((p,i)=>{p.querySelector('.number').textContent=`${i+1} / ${pages.length}`;p.querySelectorAll('[id]').forEach(e=>anchors[e.id]=i+1);});
if(chapters.length>22)toc.classList.add('toc-dense');
chapters.forEach(ch=>{const row=document.createElement('div');row.className='toc-row';row.innerHTML=`<a href="#${ch.id}">${ch.title}</a><span>${anchors[ch.id]}</span>`;toc.append(row);});
if(tocPage.querySelector('.content').scrollHeight>tocPage.querySelector('.content').clientHeight+1)problems.push('Contents exceeds one page');
const geometry=pages.map((p,i)=>{
 const c=p.querySelector('.content'),r=c.getBoundingClientRect();
 const outside=[...c.querySelectorAll('p,li,th,td,h1,h2,h3,h4,pre,img')].filter(e=>{const b=e.getBoundingClientRect();return b.right>r.right+1||b.left<r.left-1||b.bottom>r.bottom+1||e.scrollWidth>e.clientWidth+2;}).map(e=>e.tagName+': '+e.textContent.slice(0,70));
 if(outside.length)problems.push('Page '+(i+1)+' bounds: '+outside.join(' | '));
 return {page:i+1,landscape:p.classList.contains('landscape'),contentHeight:c.clientHeight,scrollHeight:c.scrollHeight,outside};
});
const links=[...document.querySelectorAll('a')].map(a=>a.getAttribute('href'));
links.filter(h=>h.startsWith('#')).forEach(h=>{if(!document.getElementById(h.slice(1)))problems.push('Missing anchor '+h);});
window.publicationReport={images:[...document.querySelectorAll('.screenshot-page img')].map(e=>({src:e.src,width:e.naturalWidth,height:e.naturalHeight,page:pages.indexOf(e.closest('.page'))+1})),pageCount:pages.length,anchors,geometry,problems,links,expectedText,expectedBlocks,pendingCount};window.paginationReady=true;
})();
