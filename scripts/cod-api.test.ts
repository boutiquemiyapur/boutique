import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fixture } from './payment-fixture.js';

const outfile = resolve('node_modules/.cache/cod-api-fixture.mjs');
await build({ entryPoints: ['api/orders/create.ts'], outfile, bundle: true, platform: 'node', format: 'esm', packages: 'external', plugins: [{ name: 'cod-local-auth', setup(b) {
  b.onResolve({ filter: /payments\/http\.js$/ }, () => ({ path: 'http', namespace: 'fixture' }));
  b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ resolveDir: process.cwd(), contents: `
    export {failure,prepare,jsonBody,rateLimit} from './server/payments/http';
    import {PaymentError} from './server/payments/errors';
    export const database=()=>globalThis.codFixture.db;
    export const authenticate=async(req,admin=false)=>{
      const h=req.headers.authorization;
      if(!['Bearer uid','Bearer admin'].includes(h))throw new PaymentError('AUTH_INVALID',401);
      if(admin&&h!=='Bearer admin')throw new PaymentError('ADMIN_REQUIRED',403);
      return h==='Bearer admin'?'admin':'uid';
    };` }));
} }] });
const { default: handler } = await import(pathToFileURL(outfile).href);
async function invoke(body: unknown, auth: string | undefined = 'Bearer uid', method = 'POST') {
  let status: number, result: any;
  await handler({ method, headers: { authorization: auth, 'content-type': 'application/json' }, body }, { setHeader() {}, status(v: number) { status = v; return this; }, json(v: unknown) { result = v; } });
  return { status: status!, result };
}
test('COD API requires authentication/admin role, rejects online-disable fields, and exposes no mutable online control', async () => {
  const f = fixture(10); (globalThis as any).codFixture = f;
  assert.equal((await invoke({ action: 'settings' }, undefined, 'GET')).status, 405);
  assert.equal((await invoke({ action: 'settings' }, 'Bearer expired')).status, 401);
  assert.equal((await invoke({ action: 'set-cod', codEnabled: true, revision: 0 })).status, 403);
  assert.equal((await invoke({ action: 'set-cod', codEnabled: true, onlineEnabled: false, revision: 0 }, 'Bearer admin')).status, 400);
  assert.equal((await invoke({ action: 'settings' })).result.settings.onlineEnabled, true);
  assert.equal((await invoke({ action: 'set-cod', codEnabled: true, revision: 0 }, 'Bearer admin')).status, 200);
  const body = { ...f.request, action: 'create', paymentMethod: 'cod', expectedAmountPaise: 149900 };
  assert.equal((await invoke({ ...body, paymentMethod: 'free' })).status, 400);
  assert.equal((await invoke({ ...body, paymentMethod: 'razorpay' })).status, 400);
  assert.equal((await invoke({ ...body, expectedAmountPaise: '149900' })).status, 400);
  assert.equal((await invoke({ ...body, totalINR: 1 })).status, 400);
  assert.equal((await invoke({ ...body, loyaltyPoints: 100 })).status, 400);
  const created = await invoke(body); assert.equal(created.status, 200); assert.equal(created.result.order.paymentStatus, 'Pending');
  const duplicate = await invoke(body); assert.equal(duplicate.result.order.id, created.result.order.id);
  assert.equal(f.docs.get('products/dress').data.stockCount, 9); assert.equal(f.calls, 0);
  assert.equal((await invoke({ action: 'set-cod', codEnabled: false, revision: 1 }, 'Bearer admin')).status, 200);
  const blocked = await invoke({ ...body, intentId: 'different-cod-intent-123' });
  assert.equal(blocked.status, 409); assert.equal(blocked.result.code, 'COD_DISABLED');
  assert.equal((await invoke({ action: 'settings' })).result.settings.onlineEnabled, true);
});
