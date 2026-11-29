import { firebaseAuth } from '../firebase/config';
import type { Order } from '../types';
export type CodSettings = { codEnabled: boolean; onlineEnabled: true; revision: number; updatedAt: string | null };
const messages: Record<string, string> = {
  COD_DISABLED: 'Cash on Delivery is no longer available. Choose Online Payment.',
  COD_SETTINGS_CHANGED: 'Another admin changed COD settings. Refresh and try again.',
  COD_PRICE_CHANGED: 'Prices or charges changed. Review the refreshed cart and total before placing your COD order.',
  INTENT_CONFLICT: 'This checkout already uses another payment method. Check My Orders and cancel that attempt before choosing a different method.',
  INVALID_OPTIONS_OR_STOCK: 'Stock or selected options changed. Review your cart.',
  INVALID_COUPON: 'This coupon is no longer valid. Review your cart.',
  EXPIRED_OR_INVALID_COUPON: 'This coupon expired. Remove it and review your cart.',
  RATE_LIMITED: 'Please wait a minute before trying again.',
};
async function codApi<T>(body: unknown): Promise<T> {
  const user = firebaseAuth?.currentUser;
  if (!user) throw new Error('Please sign in to continue.');
  const token = await user.getIdToken();
  if (firebaseAuth?.currentUser?.uid !== user.uid) throw new Error('Your account changed. Sign in again.');
  let response: Response;
  try {
    response = await fetch('/api/orders/create', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(25_000) });
  } catch {
    throw new Error('The request could not be confirmed. Check My Orders or refresh settings before retrying. A COD order may already have been placed.');
  }
  const result = await response.json().catch(() => null);
  if (firebaseAuth?.currentUser?.uid !== user.uid) throw new Error('Your account changed. Sign in again.');
  if (!response.ok || !result) throw new Error(messages[result?.code] || 'The request could not be confirmed. Check My Orders or refresh settings before retrying.');
  return result as T;
}
export const loadCodSettings = () => codApi<{ settings: CodSettings }>({ action: 'settings' });
export const saveCodSettings = (codEnabled: boolean, revision: number) => codApi<{ settings: CodSettings }>({ action: 'set-cod', codEnabled, revision });
export const createCodOrder = (checkout: unknown, expectedAmountPaise: number) => codApi<{ order: Order }>({ ...(checkout as object), action: 'create', paymentMethod: 'cod', expectedAmountPaise });
