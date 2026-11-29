import React from 'react';
import type { PaymentMethod } from '../../types';
export function PaymentMethodSelector({ codEnabled, value, disabled, onChange }: { codEnabled: boolean; value: PaymentMethod; disabled: boolean; onChange: (method: PaymentMethod) => void }) {
  return <fieldset disabled={disabled} className="space-y-3"><legend className="mb-3 text-sm font-semibold">Payment method</legend>
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E6D5B8] p-4 text-sm"><input type="radio" name="payment-method" value="razorpay" checked={value === 'razorpay' || !codEnabled} onChange={() => onChange('razorpay')} className="mt-1" /><span><strong>Online Payment (Razorpay)</strong><span className="mt-1 block text-xs text-stone-600">Pay securely online. Always available.</span></span></label>
    {codEnabled && <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E6D5B8] p-4 text-sm"><input type="radio" name="payment-method" value="cod" checked={value === 'cod'} onChange={() => onChange('cod')} className="mt-1" /><span><strong>Cash on Delivery (COD)</strong><span className="mt-1 block text-xs text-stone-600">Pay the order total on delivery. No online payment is collected now.</span></span></label>}
  </fieldset>;
}
