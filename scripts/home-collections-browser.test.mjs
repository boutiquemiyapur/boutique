// Real provider, header, homepage and shop; all external services replaced locally.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
const cache = resolve('node_modules/.cache/home-collections-browser');
mkdirSync(cache, { recursive: true });
await build({ stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
 import React,{useEffect} from 'react';import {createRoot} from 'react-dom/client';
 import {StoreProvider,useStore} from './src/context/StoreContext';
 import {StorefrontHomePage} from './src/components/home/StorefrontHomePage';
 import {ProductListingPage} from './src/components/shop/ProductListingPage';
 import {Header} from './src/components/layout/Header';
 import {normalizeProduct} from './src/utils/productData';
 import {useNavigationScroll} from './src/hooks/useNavigationScroll';
 globalThis.React=React;
 globalThis.fixtureCategories=Array.from({length:13},(_,i)=>({id:'category-'+i,name:i===2?'A Collection With A Very Long Name For Special Occasions':i===0?'Dress Material':'Collection '+i,slug:'collection-'+i,sortOrder:i,isActive:i!==11,image:i===0?'/image/category-0.svg':i===3?'/image/broken.svg':''}));
 globalThis.fixtureProducts=fixtureCategories.filter((_,i)=>i!==12).map((c,i)=>normalizeProduct({id:'product-'+i,title:'Style '+i,category:c.name,priceINR:100+i,stockCount:2,images:i===4?[]:['/image/product-'+i+'.svg'],isActive:true}));
 function Router(){const s=useStore();globalThis.store=s;
  // Match App's once-registered history listener, including pre-hydration capture.
  useEffect(()=>{s.navigateFromUrl();window.addEventListener('popstate',s.navigateFromUrl);return()=>window.removeEventListener('popstate',s.navigateFromUrl)},[]);
  useNavigationScroll(s.activeView);
  return <><Header/>{s.activeView==='home'?<StorefrontHomePage/>:s.activeView==='shop'?<ProductListingPage/>:<div role="status">View: {s.activeView} {s.saleSlug}</div>}</>;
 }
 createRoot(document.getElementById('root')).render(<StoreProvider><Router/></StoreProvider>);
 ` }, outfile: resolve(cache, 'fixture.js'), bundle: true, platform: 'browser', format: 'esm', plugins: [{ name: 'local-services', setup(b) {
  // Preserve the real header markup and logo dimensions without a remote request.
  b.onLoad({ filter: /config[\\/]brand\.tsx$/ }, ({ path }) => ({ loader: 'tsx', contents: readFileSync(path, 'utf8').replace(/const logoSrc = '[^']+';/, "const logoSrc = '/brand.png';") }));
  const mocks = {
   'firebase/config': `export const firebaseAuth=null;export const firestore=null;`,
   'firebase/auth': `export const startAuthSession=fn=>{fn(null);return()=>{}};export const authErrorMessage=e=>e.message;export const logoutFirebaseUser=async()=>{};export const signInWithEmail=async()=>{};export const registerWithEmail=async()=>{};export const requestPasswordReset=async()=>{};`,
   'hooks/useCampaignCatalog': `export const useCampaignCatalog=products=>({products,campaigns:[],status:'ready'});`,
   'services/paymentClient': `const forbidden=()=>{throw Error('Payment call in collection fixture')};export const paymentApi=forbidden,openPayment=forbidden,prepareCartCheckout=forbidden,checkoutBusinessRequest=forbidden;`,
   'services/commerceRepository': `export const cartLineKey=()=>'';export const normalizeCartItems=x=>x;export const normalizeWishlistProductIds=x=>x;export const commerceRepository={subscribeToCatalog:(next,error)=>{globalThis.emitProducts=next;globalThis.failProducts=error;next(fixtureProducts);return()=>{}},loadCoupons:async()=>[]};`,
   'services/cmsRepository': `export const DEFAULT_CMS={banners:[{id:'banner',image:'/image/banner.svg',title:'Festive Offers',subtitle:'Quality you love',ctaText:'Check collection',ctaDestination:'/sale/fixture-sale',displayOrder:0}],content:{collectionHeading:'Crafted for every occasion',collectionDescription:'Discover boutique styles',homeEyebrow:'',newArrivalsHeading:'New arrivals'},contact:{},checkoutCharges:[],lowStockThreshold:3};export const cmsRepository={loadPublicCms:async()=>DEFAULT_CMS,subscribeToStoreSettings:()=>()=>{},subscribeToCategories:(next,error)=>{globalThis.emitCategories=next;globalThis.failCategories=error;if(location.search.includes('holdCategories'))return()=>{};const t=setTimeout(()=>next(fixtureCategories),150);return()=>clearTimeout(t)}};`,
  };
  for (const name of Object.keys(mocks)) b.onResolve({ filter: new RegExp(name + '$') }, () => ({ path: name, namespace: 'fixture' }));
  b.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({ contents: mocks[path] }));
 } }] });
const css = readdirSync('dist/assets').find(name => name.endsWith('.css'));
assert.ok(css, 'Run the production build first');
const cssContent = readFileSync(resolve('dist/assets', css));
const server = createServer((req, res) => {
 if (req.url === '/brand.png') { res.setHeader('Content-Type', 'image/png'); return res.end(readFileSync('public/abcollectionslogo.png')); }
 if (req.url === '/fixture.js') { res.setHeader('Content-Type', 'text/javascript'); return res.end(readFileSync(resolve(cache, 'fixture.js'))); }
 if (req.url === '/style.css') { res.setHeader('Content-Type', 'text/css'); return res.end(cssContent); }
 if (req.url === '/image/broken.svg') { res.statusCode = 404; return res.end(); }
 if (req.url.startsWith('/image/')) { res.setHeader('Content-Type', 'image/svg+xml'); return res.end(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640"><rect width="640" height="640" fill="#ded3bf"/><path d="M240 130L140 210l70 100 30-25v240h160V285l30 25 70-100-100-80-50 30-50-30" fill="#17335c"/><text x="20" y="600" font-size="22">${req.url.slice(7)}</text></svg>`); }
 res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><div id="root"></div><script type="module" src="/fixture.js"></script>');
});
await new Promise(r => server.listen(9036, '127.0.0.1', r));
const executable = process.env.GALLERY_BROWSER_EXECUTABLE || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile = resolve(cache, `profile-${Date.now()}`);
const browser = spawn(executable, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--disable-background-networking', '--disable-extensions', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket; const pending = new Map(); let seq = 0;
try {
 let targets;
 for (let i = 0; i < 60; i++) { try { const port = Number(readFileSync(resolve(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]); targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await delay(100); } }
 assert.ok(targets, 'Isolated browser did not start');
 socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
 await new Promise((r, j) => { socket.addEventListener('open', r, { once: true }); socket.addEventListener('error', j, { once: true }); });
 const errors = [];
 socket.addEventListener('message', event => { const m = JSON.parse(String(event.data)); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(JSON.stringify(m.params.args)); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result); } });
 const command = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
 const evaluate = async expression => { const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); assert.equal(result.exceptionDetails, undefined, JSON.stringify(result.exceptionDetails)); return result.result.value; };
 const wait = async expression => { for (let i = 0; i < 100; i++) { if (await evaluate(`Boolean(${expression})`)) return; await delay(50); } assert.fail('Condition did not settle: ' + expression); };
 await command('Page.enable'); await command('Runtime.enable'); await command('Network.enable');
 await command('Network.setBlockedURLs', { urls: ['https://*'] });
 await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
 const home = async () => { await command('Page.navigate', { url: 'http://127.0.0.1:9036/' }); await wait("document.querySelectorAll('[aria-label=\"Browse collections\"] a').length===11"); };
 const links = '[aria-label="Browse collections"] a';
 for (const width of [320, 360, 375, 390, 430, 768, 1024, 1440, 1920]) {
  await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 768 });
  await command('Emulation.setTouchEmulationEnabled', { enabled: width < 768 });
  await home();
  assert.equal(await evaluate(`(()=>{const section=document.querySelector('#home-collections-heading').closest('section');return section.previousElementSibling.getAttribute('aria-roledescription')==='carousel'&&section.nextElementSibling.textContent.includes('Crafted for every occasion')})()`), true);
  assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll(${JSON.stringify(links)}),a=>a.getAttribute('href'))`), Array.from({ length: 11 }, (_, i) => '/collections/collection-' + i));
  await evaluate(`window.scrollTo(0,document.querySelector('#home-collections-heading').closest('section').offsetTop-document.querySelector('[data-store-header]').offsetHeight-12)`);
  await wait(`document.querySelector(${JSON.stringify(links + ' img')})?.naturalWidth>0`);
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(links + ' img')}).getAttribute('src')`), '/image/category-0.svg');
  assert.equal(await evaluate(`document.querySelectorAll(${JSON.stringify(links)})[1].querySelector('img').getAttribute('src')`), '/image/product-1.svg');
  assert.equal(await evaluate(`(()=>{const row=document.querySelector('[aria-label="Browse collections"]');return [...row.querySelectorAll('a')].every(a=>a.scrollWidth<=a.clientWidth)&&document.documentElement.scrollWidth<=innerWidth})()`), true);
  const layout = await evaluate(`(()=>{const row=document.querySelector('[aria-label="Browse collections"]');const section=row.closest('section');return {scrollbar:getComputedStyle(row).scrollbarWidth,webkitScrollbar:getComputedStyle(row,'::-webkit-scrollbar').display,scrollbarHeight:row.offsetHeight-row.clientHeight,overflow:getComputedStyle(row).overflowX,rowBottom:getComputedStyle(row).paddingBottom,collectionBottom:getComputedStyle(section.firstElementChild).paddingBottom,productTop:getComputedStyle(section.nextElementSibling).paddingTop,productBottom:getComputedStyle(section.nextElementSibling).paddingBottom}})()`);
  assert.equal(layout.scrollbar, 'none'); assert.equal(layout.webkitScrollbar, 'none'); assert.equal(layout.scrollbarHeight, 0);
  assert.equal(layout.overflow, 'auto'); assert.equal(layout.rowBottom, '4px');
  assert.equal(layout.collectionBottom, width < 640 ? '12px' : width < 1024 ? '16px' : '20px');
  assert.equal(layout.productTop, width < 640 ? '32px' : width < 1024 ? '40px' : '48px');
  assert.equal(layout.productBottom, width < 640 ? '64px' : '80px');
  const rowBox = await evaluate(`(()=>{const r=document.querySelector('[aria-label="Browse collections"]').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
  if (width < 768) {
   const x = Math.round(rowBox.x + rowBox.width - 20), y = Math.round(rowBox.y + rowBox.height - 40);
   await command('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
   for (let step = 1; step <= 8; step++) { await command('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - step * 22, y }] }); await delay(30); }
   await command('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else if (width >= 1024) {
   const point = await evaluate(`(()=>{const r=document.querySelector('[aria-label="Next collections"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
   await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
   await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  }
  else await evaluate(`document.querySelector('[aria-label="Browse collections"]').scrollBy({left:200})`);
  await wait(`document.querySelector('[aria-label="Browse collections"]').scrollLeft>0`);
  await evaluate(`document.querySelector('[aria-label="Browse collections"]').scrollLeft=0`);
  await evaluate(`document.querySelector('[aria-label="Browse collections"]').focus()`);
  for (let key = 0; key < 8; key++) {
   await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
   await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
   await delay(25);
  }
  await wait(`document.querySelector('[aria-label="Browse collections"]').scrollLeft>0`);
  await evaluate(`document.querySelector('[aria-label="Browse collections"]').scrollLeft=0`);
  if (width >= 768) {
   await command('Input.dispatchMouseEvent', { type: 'mouseWheel', x: rowBox.x + rowBox.width / 2, y: rowBox.y + rowBox.height / 2, deltaX: 220, deltaY: 0 });
   await wait(`document.querySelector('[aria-label="Browse collections"]').scrollLeft>0`);
   await evaluate(`document.querySelector('[aria-label="Browse collections"]').scrollLeft=0`);
  }
  // Let native keyboard/wheel inertia finish before capturing the resting layout.
  await evaluate(`document.querySelector('[aria-label="Browse collections"]').blur()`);
  await delay(250);
  await evaluate(`document.querySelector('[aria-label="Browse collections"]').scrollTo({left:0,behavior:'instant'})`);
  await wait(`document.querySelector('[aria-label="Browse collections"]').scrollLeft===0`);
  const shot = await command('Page.captureScreenshot', { format: 'png' }); writeFileSync(resolve(cache, `collections-${width}.png`), Buffer.from(shot.data, 'base64'));
  for (let i = 0; i < 11; i++) {
   await evaluate(`document.querySelectorAll(${JSON.stringify(links)})[${i}].click()`);
   await wait(`location.pathname==='/collections/collection-${i}'&&document.querySelector('h1')?.textContent===fixtureCategories[${i}].name`);
   assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('article button[aria-label^="View Style"]'),b=>b.getAttribute('aria-label'))`), ['View Style ' + i]);
   await evaluate('history.back()'); await wait(`location.pathname==='/'&&Boolean(document.querySelector('#home-collections-heading'))`);
  }
  // The history listener was created before categories loaded: exercise Forward too.
  await evaluate('history.forward()'); await wait("location.pathname==='/collections/collection-10'&&document.querySelector('h1')?.textContent==='Collection 10'");
  await command('Page.reload'); await wait("document.querySelector('h1')?.textContent==='Collection 10'");
  console.log(width + 'px: hidden scrollbar, spacing, touch/buttons, keyboard/wheel scrolling, category filters, Back/Forward and refresh passed');
 }
 await command('Page.navigate', { url: 'http://127.0.0.1:9036/?holdCategories' });
 await wait("document.querySelector('[aria-label=\"Loading collections\"]')");
 assert.equal(await evaluate("document.body.textContent.includes('Crafted for every occasion')"), true);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.home-product-discovery')).paddingTop"), '48px');
 await evaluate('emitCategories(fixtureCategories)'); await wait("document.querySelector('#home-collections-heading')");
 // Keyboard activation follows the same canonical category link as touch/mouse.
 await evaluate(`document.querySelector(${JSON.stringify(links)}).focus()`);
 await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
 await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
 await wait("document.querySelector('h1')?.textContent==='Dress Material'");
 await home();
 await evaluate(`document.querySelector(${JSON.stringify(links)}).scrollIntoView({block:'center'})`);
 const cardPoint = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(links)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...cardPoint, button: 'left', clickCount: 1 });
 await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...cardPoint, button: 'left', clickCount: 1 });
 await wait("document.querySelector('h1')?.textContent==='Dress Material'");
 await home();
 await evaluate('emitCategories(fixtureCategories.map(c=>({...c,isActive:false})))'); await wait("!document.querySelector('#home-collections-heading')");
 await evaluate('emitCategories(fixtureCategories.map(c=>({...c,isActive:true})))'); await wait(`document.querySelectorAll(${JSON.stringify(links)}).length===12`);
 await evaluate('emitCategories([])'); await wait("!document.querySelector('#home-collections-heading')");
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.home-product-discovery')).paddingTop"), '80px');
 await evaluate('emitCategories(fixtureCategories)'); await wait(`document.querySelectorAll(${JSON.stringify(links)}).length===11`);
 await evaluate(`document.querySelectorAll(${JSON.stringify(links)})[3].scrollIntoView()`);
 await wait(`document.querySelectorAll(${JSON.stringify(links)})[3].textContent.includes('Image unavailable')`);
 assert.equal(await evaluate(`document.querySelectorAll(${JSON.stringify(links)})[4].textContent.includes('Image unavailable')`), true);
 await evaluate("failCategories(Error('fixture category error'))"); await wait("!document.querySelector('#home-collections-heading')");
 assert.equal(await evaluate("document.body.textContent.includes('Crafted for every occasion')"), true);
 await home(); await evaluate(`document.querySelector('[aria-roledescription="carousel"] button[aria-label="Open Festive Offers collection"]').click()`); await wait("store.activeView==='sale'&&store.saleSlug==='fixture-sale'");
 await home(); await evaluate("document.querySelector('[aria-roledescription=\"carousel\"] button').click()"); await wait("store.activeView==='sale'");
 await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 1000, deviceScaleFactor: 1, mobile: true }); await home();
 await evaluate("document.querySelector('[aria-label=\"Open menu\"]').click()"); await wait("document.querySelector('#mobile-navigation-drawer')");
 await evaluate("[...document.querySelectorAll('#mobile-navigation-drawer button')].find(b=>b.textContent==='Dress Material').click()"); await wait("document.querySelector('h1')?.textContent==='Dress Material'");
 await home(); await evaluate("document.querySelector('[aria-label=\"Open menu\"]').click()"); await wait("document.querySelector('#mobile-navigation-drawer')");
 await evaluate("[...document.querySelectorAll('#mobile-navigation-drawer button')].find(b=>b.textContent==='Festive Offers').click()"); await wait("store.activeView==='sale'");
 assert.deepEqual(errors, [], 'No runtime or React console errors');
 console.log('Dynamic eligibility, missing/broken media, category failure isolation, menu and banner routes passed. All services were local fixtures.');
 await command('Browser.close');
} finally { socket?.close(); browser.kill(); await new Promise(r => server.close(r)); }
