// Real checkout/settings components and COD client; synthetic data and intercepted APIs only.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const cache = resolve('node_modules/.cache/cod-browser'); mkdirSync(cache, { recursive: true });
await build({ stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {CheckoutPage} from './src/components/checkout/CheckoutPage';
import {AdminCodSettings} from './src/components/admin/AdminCodSettings';
const address={fullName:'Local Test',phone:'9999999999',email:'test@example.invalid',addressLine1:'Local Test Street',city:'Hyderabad',state:'Telangana',pincode:'500001',country:'India'};
const product={id:'local-dress',title:'Local test dress',priceINR:100,images:[],colors:[],availableSizes:[],stockCount:10,isActive:true,customStitchingFeeINR:0};
const item={cartItemId:'local',product,selectedColor:'',selectedSize:'',quantity:1,isCustomTailored:false,tailoringFeeINR:0};
window.fixtureCalls=[];window.fixtureNavigations=[];
window.fixtureStore={cart:[item],customer:{...address,savedAddresses:[address]},authStatus:'authenticated',isCustomerDataReady:true,privateDataError:false,requireAuth(){},
 formatPrice:n=>'INR '+n,cartSubtotalINR:100,cartTailoringTotalINR:0,cartDiscountINR:0,cartCharges:[],cartTotalINR:100,appliedCoupon:null,orders:[],showToast(){},
 navigate:(...a)=>window.fixtureNavigations.push(a),createOrder:async(a,b,method)=>{window.fixtureCalls.push(method);return {kind:method==='cod'?'cod-placed':'pending',order:{id:'local-order',paymentMethod:method,paymentProvider:method,codOrderVersion:method==='cod'?1:undefined,paymentStatus:'Pending',orderStatus:'Order Placed'}};}};
function Harness(){const [mode,setMode]=useState('checkout');window.fixtureShow=setMode;return mode==='checkout'?<CheckoutPage/>:<AdminCodSettings/>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><Harness/></React.StrictMode>);
` }, outfile: resolve(cache,'fixture.js'), bundle: true, format: 'iife', platform: 'browser', plugins: [{ name:'cod-browser-boundaries', setup(b) {
  b.onResolve({filter:/context\/StoreContext$/},()=>({path:'store',namespace:'fixture'}));
  b.onResolve({filter:/firebase\/config$/},()=>({path:'auth',namespace:'fixture'}));
  b.onLoad({filter:/.*/,namespace:'fixture'},({path})=>({contents:path==='store'?'export const useStore=()=>window.fixtureStore;':"export const firebaseAuth={currentUser:{uid:'local-admin',getIdToken:async()=> 'local-test-token'}};"}));
} }] });
const css = readdirSync('dist/assets').find(name=>name.endsWith('.css'));
if (!css) throw Error('Run the production build first');
writeFileSync(resolve(cache,'style.css'),readFileSync(resolve('dist/assets',css)));
const python = String.raw`
from pathlib import Path
import json
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
cache=Path('node_modules/.cache/cod-browser')
state={'codEnabled':True,'revision':1,'fail':False}
html='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>'
def route(req):
 path=urlsplit(req.request.url).path
 if path=='/api/orders/create':
  body=req.request.post_data_json
  assert req.request.headers.get('authorization')=='Bearer local-test-token'
  if state['fail']:req.fulfill(status=503,json={'code':'LOCAL_TEST_ERROR'});return
  if body['action']=='set-cod':
   assert body['revision']==state['revision'];state['codEnabled']=body['codEnabled'];state['revision']+=1
  else:assert body['action']=='settings'
  req.fulfill(json={'settings':{'codEnabled':state['codEnabled'],'onlineEnabled':True,'revision':state['revision'],'updatedAt':'2026-11-29T00:00:00.000Z'}});return
 if path in ['/fixture.js','/style.css']:req.fulfill(path=str(cache/path.lstrip('/')),content_type='application/javascript' if path.endswith('.js') else 'text/css');return
 if req.request.resource_type=='document':req.fulfill(body=html,content_type='text/html');return
 req.fulfill(status=404,body='')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
 page=browser.new_page();page.route('**/*',route);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def payment_step():
  page.locator('#checkout-step1-continue-btn').click();page.locator('#checkout-step2-continue-btn').click()
 for width in [320,375,390,430,768,1024,1440]:
  state['codEnabled']=True
  page.set_viewport_size({'width':width,'height':1000});page.goto('https://cod.local/');payment_step()
  online=page.get_by_role('radio',name='Online Payment (Razorpay)',exact=False)
  cod=page.get_by_role('radio',name='Cash on Delivery (COD)',exact=False)
  cod.wait_for();assert online.is_checked();cod.check();assert cod.is_checked()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  if width in [320,1440]:page.screenshot(path=str(cache/f'checkout-{width}.png'),full_page=True)
  page.locator('#checkout-place-order-submit-btn').click();page.wait_for_function("window.fixtureCalls[0]==='cod'")
  assert page.evaluate("fixtureNavigations.some(x=>x[0]==='order-confirmation')")
  page.evaluate("fixtureShow('admin')");toggle=page.get_by_role('switch',name='Cash on Delivery (COD)')
  page.wait_for_function("document.querySelector('[role=switch]')?.getAttribute('aria-checked')==='true'")
  assert page.get_by_role('switch').count()==1
  if width in [320,1440]:page.screenshot(path=str(cache/f'admin-{width}.png'),full_page=True)
  toggle.click();page.wait_for_function("document.querySelector('[role=switch]')?.getAttribute('aria-checked')==='false'")
  assert not state['codEnabled']
  page.evaluate("fixtureShow('checkout')");payment_step()
  assert page.get_by_role('radio').count()==1 and online.is_checked()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.evaluate("fixtureShow('admin')");toggle.wait_for();toggle.click()
  page.wait_for_function("document.querySelector('[role=switch]')?.getAttribute('aria-checked')==='true'")
 state['fail']=True;page.reload();payment_step()
 page.get_by_text('COD availability could not be checked.',exact=False).wait_for()
 assert page.get_by_role('radio').count()==1 and online.is_enabled()
 page.evaluate("fixtureShow('admin')");page.get_by_role('alert').wait_for();assert page.get_by_role('switch').is_disabled()
 assert not errors,errors
 browser.close()
print('PASS: checkout COD ON/OFF, online fallback, COD submit method, admin enable/disable, failure states and no overflow at 320/375/390/430/768/1024/1440px. All requests intercepted; no live services.')
`;
const result=spawnSync('python',['-c',python],{stdio:'inherit',windowsHide:true,timeout:120000});
if(result.error)throw result.error;
process.exitCode=result.status||0;
