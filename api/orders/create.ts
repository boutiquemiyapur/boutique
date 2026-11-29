import { authenticate, database, failure, jsonBody, prepare, rateLimit, type Request, type Response } from '../../server/payments/http.js';
import { object, only, parseCheckout } from '../../server/payments/validation.js';
import { requireCondition } from '../../server/payments/errors.js';
import { CodOrderService, CodSettingsService } from '../../server/orders/cod.js';

// Reuse an existing function: remain inside the Vercel Hobby function budget.
export default async function handler(req: Request, res: Response) {
  try {
    prepare(req, res); const body = object(jsonBody(req));
    requireCondition(typeof body.action === 'string' && ['create', 'settings', 'set-cod'].includes(body.action), 'INVALID_ORDER_ACTION');
    const uid = await authenticate(req, body.action === 'set-cod');
    const db = database(); await rateLimit(db, uid, body.action === 'create' ? 'create' : 'cod-settings');
    const settings = new CodSettingsService(db);
    if (body.action === 'settings') {
      only(body, ['action']); return res.status(200).json({ settings: await settings.read() });
    }
    if (body.action === 'set-cod') {
      only(body, ['action', 'codEnabled', 'revision']);
      requireCondition(typeof body.codEnabled === 'boolean' && Number.isSafeInteger(body.revision), 'INVALID_COD_SETTINGS');
      return res.status(200).json({ settings: await settings.set(uid, body.codEnabled, Number(body.revision)) });
    }
    only(body, ['action', 'paymentMethod', 'expectedAmountPaise', 'intentId', 'items', 'shippingAddress', 'couponCode']);
    requireCondition(body.paymentMethod === 'cod', 'INVALID_PAYMENT_METHOD');
    requireCondition(typeof body.expectedAmountPaise === 'number', 'INVALID_PAYABLE_AMOUNT');
    const { action: _action, paymentMethod: _method, expectedAmountPaise, ...checkout } = body;
    return res.status(200).json(await new CodOrderService(db).create(uid, parseCheckout(checkout), Number(expectedAmountPaise)));
  } catch (e) { return failure(res, e); }
}
