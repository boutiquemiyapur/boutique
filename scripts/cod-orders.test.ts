import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './payment-fixture.js';
import { CodOrderService, CodSettingsService } from '../server/orders/cod.js';
import { CancellationService } from '../server/orders/cancellation.js';
import { fulfilOrder } from '../server/orders/fulfil.js';
import { parseCheckout } from '../server/payments/validation.js';
import { confirmedPayment, paymentPresentation, completedSale, checkoutFeedback } from '../src/utils/paymentState.js';

const now = () => 1_800_000_000_000;
async function enabled(stock = 5) {
  const f = fixture(stock); const settings = new CodSettingsService(f.db, now);
  await settings.set('admin', true, 0);
  return { ...f, f, settings, cod: new CodOrderService(f.db, now) };
}

test('COD defaults OFF, malformed controls fail closed, online control is always true', async () => {
  const f = fixture(); const settings = new CodSettingsService(f.db, now);
  assert.deepEqual(await settings.read(), { codEnabled: false, onlineEnabled: true, revision: 0, updatedAt: null });
  await assert.rejects(new CodOrderService(f.db, now).create('uid', f.request, 149900), /COD_DISABLED/);
  assert.equal(f.docs.get('products/dress').data.stockCount, 2);
  f.docs.set('paymentSettings/control', { codEnabled: 'true', revision: 1 });
  await assert.rejects(settings.read(), /COD_SETTINGS_REVIEW_REQUIRED/);
  await assert.rejects(new CodOrderService(f.db, now).create('uid', f.request, 149900), /COD_SETTINGS_REVIEW_REQUIRED/);
});

test('admin revision control, audit trail and OFF never disable online checkout', async () => {
  const { f, settings, cod } = await enabled();
  await assert.rejects(settings.set('admin', false, 0), /COD_SETTINGS_CHANGED/);
  const off = await settings.set('admin', false, 1);
  assert.equal(off.onlineEnabled, true); assert.equal(off.revision, 2);
  assert.equal(f.docs.get('paymentSettings/control/history/2').updatedBy, 'admin');
  await assert.rejects(cod.create('uid', f.request, 149900), /COD_DISABLED/);
  assert.equal((await f.service.create('uid', f.request)).order.paymentProvider, 'razorpay');
  assert.equal(f.calls, 1);
});

test('COD placement consumes stock once, stays unpaid, clears only purchased cart units and has no provider attempt', async () => {
  const { f, cod, settings } = await enabled();
  f.docs.set('carts/uid', { ownerId: 'uid', items: [
    { cartItemId: 'dress-cart', product: { id: 'dress' }, selectedColor: 'Red', selectedSize: 'S', isCustomTailored: false, quantity: 3 },
    { cartItemId: 'other', product: { id: 'other' }, selectedColor: '', selectedSize: '', isCustomTailored: false, quantity: 1 },
  ] });
  const results = await Promise.all(Array.from({ length: 6 }, () => cod.create('uid', f.request, 149900)));
  const order = results[0].order; assert.ok(results.every(r => r.order.id === order.id));
  assert.equal(order.paymentMethod, 'cod'); assert.equal(order.paymentStatus, 'Pending');
  assert.equal(order.paymentProvider, 'cod'); assert.equal(order.razorpayOrderId, undefined); assert.equal(order.paidAt, undefined);
  assert.equal(confirmedPayment(order), false); assert.equal(completedSale({ ...order, orderStatus: 'Delivered' }), false);
  assert.equal(paymentPresentation(order).label, 'Pending Collection / Unpaid');
  assert.equal(checkoutFeedback({ kind: 'cod-placed', order }).navigate, true);
  assert.equal(f.docs.get('products/dress').data.stockCount, 4);
  assert.equal(f.docs.get('products/dress').inventoryVersion, 1);
  assert.equal(f.docs.get(`inventoryReservations/${order.id}`).state, 'CONSUMED');
  assert.equal(f.docs.has(`paymentAttempts/${order.id}`), false); assert.equal(f.calls, 0);
  assert.equal(f.docs.get('carts/uid').items[0].quantity, 2); assert.equal(f.docs.get('carts/uid').items[1].cartItemId, 'other');
  await settings.set('admin', false, 1);
  assert.equal((await cod.create('uid', f.request, 149900)).order.id, order.id);
  assert.equal(f.docs.get('carts/uid').items[0].quantity, 2);
});

test('COD and online attempts cannot reuse an intent across methods in either direction', async () => {
  const { f, cod } = await enabled();
  await cod.create('uid', f.request, 149900);
  await assert.rejects(f.service.create('uid', f.request), /INTENT_CONFLICT/);
  await assert.rejects(cod.create('uid', { ...f.request, items: [{ ...f.request.items[0], quantity: 2 }] }, 299800), /INTENT_CONFLICT/);
  const other = await enabled(); await other.f.service.create('uid', other.f.request);
  await assert.rejects(other.cod.create('uid', other.f.request, 149900), /INTENT_CONFLICT/);
});

test('COD pricing uses current discounts and configured charges, with atomic rejection of price changes', async () => {
  const { f, cod } = await enabled();
  f.docs.set('coupons/TEN', { status: 'active', data: { code: 'TEN', isActive: true, expiryDate: '2035-01-01', discountType: 'percentage', discountValue: 10, minCartValueINR: 1000 } });
  f.docs.set('settings/admin', { data: { checkoutCharges: [{ id: 'shipping', name: 'Shipping', type: 'fixed', value: 50, enabled: true, sortOrder: 0 }] } });
  const request = { ...f.request, couponCode: 'TEN' };
  // Existing whole-INR rounding: 1499 - 150 + 50 = 1399.
  await assert.rejects(cod.create('uid', request, 1), /INVALID_PAYABLE_AMOUNT/);
  await assert.rejects(cod.create('uid', request, 149900), /COD_PRICE_CHANGED/);
  assert.equal(f.docs.get('products/dress').data.stockCount, 5);
  const { order } = await cod.create('uid', request, 139900);
  assert.equal(order.couponDiscountINR, 150); assert.equal(order.totalINR, 1399); assert.equal(order.charges![0].amountINR, 50);
});

test('invalid stock, options, coupons, loyalty fields and client totals are rejected without partial writes', async () => {
  const { f, cod } = await enabled();
  for (const request of [
    { ...f.request, items: [{ ...f.request.items[0], selectedSize: 'invalid' }] },
    { ...f.request, items: [{ ...f.request.items[0], quantity: 6 }] },
    { ...f.request, couponCode: 'INVALID' },
  ]) await assert.rejects(cod.create('uid', request, 149900));
  for (const field of ['totalINR', 'loyaltyPoints', 'paymentStatus', 'paymentMethod']) assert.throws(() => parseCheckout({ ...f.request, [field]: 1 }), /UNEXPECTED_FIELD/);
  assert.equal(f.docs.get('products/dress').data.stockCount, 5); assert.equal(f.calls, 0);
  assert.equal([...f.docs.keys()].filter(k => k.startsWith('orders/')).length, 0);
});

test('concurrent COD demand cannot oversell stock', async () => {
  const { f, cod } = await enabled(1);
  const results = await Promise.allSettled([cod.create('one', f.request, 149900), cod.create('two', f.request, 149900)]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal(f.docs.get('products/dress').data.stockCount, 0);
});

test('COD cart-write failure rolls back the order, stock, ledgers and intent together', async () => {
  const { f, cod } = await enabled();
  f.docs.set('carts/uid', { ownerId: 'uid', items: [{ cartItemId: 'cart-line', product: { id: 'dress' }, selectedColor: 'Red', selectedSize: 'S', isCustomTailored: false, quantity: 1 }] });
  f.failCartWrites = true;
  await assert.rejects(cod.create('uid', f.request, 149900), /fixture cart failure/);
  assert.equal(f.docs.get('products/dress').data.stockCount, 5);
  assert.equal(f.docs.get('carts/uid').items.length, 1);
  assert.equal([...f.docs.keys()].some(k => /^(orders|checkoutRequests|inventoryReservations|inventoryMovements)\//.test(k)), false);
  f.failCartWrites = false;
  assert.equal((await cod.create('uid', f.request, 149900)).order.paymentStatus, 'Pending');
});

test('COD cancellation restores ledger-backed stock exactly once and never invokes a payment/refund provider', async () => {
  const { f, cod } = await enabled(); const { order } = await cod.create('uid', f.request, 149900);
  const provider = new Proxy(f.provider, { get() { throw Error('COD must not access a provider'); } });
  const service = new CancellationService(f.db, provider, false, now);
  await fulfilOrder(f.db, 'admin', order.id, 'Confirmed');
  await service.request('uid', order.id, 'Other');
  await assert.rejects(fulfilOrder(f.db, 'admin', order.id, 'Processing'), /CANCELLATION_APPROVAL_REQUIRED/);
  await Promise.all([service.review('admin', order.id, true, 'Approved'), service.review('admin', order.id, true, 'Approved')]);
  assert.equal(f.docs.get('products/dress').data.stockCount, 5);
  assert.equal(f.docs.get(`inventoryReservations/${order.id}`).state, 'RESTORED');
  const final = f.docs.get(`orders/${order.id}`).data;
  assert.equal(final.refund.state, 'NOT_REQUIRED'); assert.equal(final.refund.amountPaise, 0); assert.equal(final.paymentStatus, 'Pending');
  await assert.rejects(f.service.owned('uid', order.id), /ORDER_NOT_FOUND/);
  await assert.rejects(f.service.reconcile(order.id), /ORDER_NOT_FOUND/);
  await assert.rejects(f.service.verify('uid', order.id, 'order_fake', 'pay_fake', 'signature', 'secret'), /ORDER_NOT_FOUND/);
  await assert.rejects(f.service.apply(order.id, { id: 'pay_fake', order_id: 'order_fake', amount: 149900, currency: 'INR', status: 'captured', captured: true, amount_refunded: 0 }), /PAYMENT_EVIDENCE_MISMATCH/);
});
