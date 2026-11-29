import type { Firestore } from 'firebase-admin/firestore';
import type { Order } from '../../src/types/index.js';
import { sanitizeFirestoreData } from '../../src/utils/firestoreData.js';
import { hasVariantInventory, withDeductedStock } from '../../src/utils/productData.js';
import { trustedCheckout } from '../payments/checkout.js';
import { purchasedSnapshot, subtractPurchased } from '../payments/cartCleanup.js';
import { requireCondition } from '../payments/errors.js';
import { checkoutId, digest, fingerprint, type CheckoutRequest } from '../payments/validation.js';

export type CodSettings = { codEnabled: boolean; onlineEnabled: true; revision: number; updatedAt: string | null };
export class CodSettingsService {
  constructor(public db: Firestore, public now = () => Date.now()) {}
  ref() { return this.db.collection('paymentSettings').doc('control'); }
  snapshot(raw: any): CodSettings {
    requireCondition(!raw || (typeof raw.codEnabled === 'boolean' && Number.isSafeInteger(raw.revision) && raw.revision > 0 && raw.revision < Number.MAX_SAFE_INTEGER && typeof raw.updatedBy === 'string' && raw.updatedBy.length > 0 && typeof raw.updatedAt === 'string' && Number.isFinite(Date.parse(raw.updatedAt))), 'COD_SETTINGS_REVIEW_REQUIRED', 409);
    // No persisted setting can switch Razorpay off.
    return { codEnabled: raw?.codEnabled === true, onlineEnabled: true, revision: raw?.revision || 0, updatedAt: raw?.updatedAt || null };
  }
  async read() { return this.snapshot((await this.ref().get()).data()); }
  async set(uid: string, codEnabled: boolean, revision: number) {
    requireCondition(uid && typeof codEnabled === 'boolean' && Number.isSafeInteger(revision) && revision >= 0 && revision < Number.MAX_SAFE_INTEGER - 1, 'INVALID_COD_SETTINGS');
    return this.db.runTransaction(async tx => {
      const raw = (await tx.get(this.ref())).data(); const current = this.snapshot(raw);
      requireCondition(current.revision === revision, 'COD_SETTINGS_CHANGED', 409);
      if (raw && current.codEnabled === codEnabled) return current;
      const next = { codEnabled, revision: revision + 1, updatedAt: new Date(this.now()).toISOString(), updatedBy: uid };
      tx.set(this.ref(), next);
      tx.set(this.ref().collection('history').doc(String(next.revision)), next);
      return this.snapshot(next);
    });
  }
}

export class CodOrderService {
  constructor(public db: Firestore, public now = () => Date.now()) {}
  async create(uid: string, request: CheckoutRequest, expectedAmountPaise: number) {
    requireCondition(Number.isSafeInteger(expectedAmountPaise) && expectedAmountPaise >= 100 && expectedAmountPaise <= 100_000_000, 'INVALID_PAYABLE_AMOUNT');
    // Shared intent namespace prevents switching the same attempt between COD
    // and Razorpay. A different method has a different financial fingerprint.
    const id = checkoutId(uid, request.intentId);
    const fp = digest(`cod:${fingerprint(request)}`);
    const ref = (name: string, key = id) => this.db.collection(name).doc(key);
    return this.db.runTransaction(async tx => {
      const prior = await tx.get(ref('checkoutRequests'));
      if (prior.exists) {
        requireCondition(prior.data()?.customerId === uid && prior.data()?.fingerprint === fp, 'INTENT_CONFLICT', 409);
        const saved = (await tx.get(ref('orders'))).data();
        requireCondition(saved?.customerId === uid && saved?.data?.paymentProvider === 'cod', 'INTENT_CONFLICT', 409);
        // A successful retry returns the existing unpaid order even if COD was
        // subsequently disabled. It never deducts stock or clears Cart again.
        return { order: saved.data as Order };
      }
      const control = new CodSettingsService(this.db, this.now);
      const settings = control.snapshot((await tx.get(control.ref())).data());
      requireCondition(settings.codEnabled, 'COD_DISABLED', 409);
      const now = this.now();
      const checkout = await trustedCheckout(this.db, tx, request, now);
      // A submitted total is a price-change guard, never a pricing authority.
      requireCondition(checkout.amountPaise === expectedAmountPaise, 'COD_PRICE_CHANGED', 409);
      const cartRef = ref('carts', uid); const cart = await tx.get(cartRef);
      const purchased = cart.data()?.ownerId === uid ? purchasedSnapshot(cart.data()?.items, checkout.items) : [];
      const remaining = cart.data()?.ownerId === uid ? subtractPurchased(cart.data()?.items, purchased) : null;
      const versions = await tx.getAll(...checkout.products.map(p => ref('products', p.id)));
      const iso = new Date(now).toISOString();
      const items = checkout.items.map(l => ({ productId: l.product.id, color: l.selectedColor, size: l.selectedSize, quantity: l.quantity, variantInventory: hasVariantInventory(l.product) }));
      const order: Order = {
        id, checkoutIntentId: request.intentId, codOrderVersion: 1,
        orderNumber: `AB-${id.slice(4, 24).toUpperCase()}`, createdAt: iso,
        items: checkout.items, shippingAddress: request.shippingAddress, shippingMethod: 'standard',
        ...checkout.legacy, subtotalINR: checkout.totals.subtotalINR,
        tailoringTotalINR: checkout.totals.tailoringTotalINR, couponDiscountINR: checkout.totals.couponDiscountINR,
        couponCodeApplied: request.couponCode, charges: checkout.totals.charges,
        totalINR: checkout.amountPaise / 100, amountPaise: checkout.amountPaise, currency: 'INR',
        paymentMethod: 'cod', paymentProvider: 'cod', paymentStatus: 'Pending',
        orderStatus: 'Order Placed', cartCleanupStatus: remaining && purchased.length ? 'DONE' : 'SKIPPED',
        timeline: [{ status: 'Order Placed', timestamp: iso, description: 'Cash on Delivery order placed. Payment is pending collection.', completed: true }],
      };
      for (const p of checkout.products) {
        const lines = checkout.items.filter(l => l.product.id === p.id).map(l => ({ colorName: l.selectedColor, size: l.selectedSize, quantity: l.quantity }));
        tx.update(ref('products', p.id), { data: sanitizeFirestoreData(withDeductedStock(p, lines)), inventoryVersion: (versions.find(v => v.id === p.id)!.data()?.inventoryVersion || 0) + 1, updatedAt: new Date(now) });
      }
      // COD consumes inventory immediately with both ledgers required by the
      // existing exactly-once cancellation restoration logic. No expiry worker.
      tx.set(ref('inventoryReservations'), { customerId: uid, orderId: id, state: 'CONSUMED', consumedAt: now, items });
      tx.set(ref('inventoryMovements', `${id}-reserve`), { orderId: id, type: 'RESERVE', items, createdAt: new Date(now) });
      tx.set(ref('inventoryMovements', `${id}-consume`), { orderId: id, type: 'CONSUME', items, createdAt: new Date(now) });
      tx.set(ref('checkoutRequests'), { customerId: uid, fingerprint: fp, orderId: id, paymentMethod: 'cod', cartCleanup: { state: order.cartCleanupStatus, completedAt: iso }, createdAt: new Date(now) });
      tx.set(ref('orders'), { customerId: uid, orderNumber: order.orderNumber, paymentStatus: order.paymentStatus, orderStatus: order.orderStatus, data: sanitizeFirestoreData(order), createdAt: new Date(now), updatedAt: new Date(now) });
      if (remaining && purchased.length) tx.update(cartRef, { items: sanitizeFirestoreData(remaining), lastPurchasedOrderId: id, checkoutGeneration: id, updatedAt: new Date(now) });
      return { order };
    });
  }
}
