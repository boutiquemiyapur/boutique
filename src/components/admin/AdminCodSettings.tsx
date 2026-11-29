import React, { useEffect, useRef, useState } from 'react';
import { loadCodSettings, saveCodSettings, type CodSettings } from '../../services/codClient';

export function AdminCodSettings() {
  const [settings, setSettings] = useState<CodSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const inFlight = useRef(false); const mounted = useRef(false);
  useEffect(() => { mounted.current = true; void refresh(); return () => { mounted.current = false; }; }, []);
  async function refresh() {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setError('');
    try { const result = await loadCodSettings(); if (mounted.current) setSettings(result.settings); }
    catch (e) { if (mounted.current) { setSettings(null); setError(e instanceof Error ? e.message : 'COD settings could not be loaded.'); } }
    finally { inFlight.current = false; if (mounted.current) setBusy(false); }
  }
  async function toggle() {
    if (inFlight.current || !settings) return;
    inFlight.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const result = await saveCodSettings(!settings.codEnabled, settings.revision);
      if (mounted.current) { setSettings(result.settings); setNotice(result.settings.codEnabled ? 'Cash on Delivery enabled.' : 'Cash on Delivery disabled for new orders. Existing orders are unchanged.'); }
    } catch (e) { if (mounted.current) { setSettings(null); setError(e instanceof Error ? e.message : 'COD settings could not be saved.'); } }
    finally { inFlight.current = false; if (mounted.current) setBusy(false); }
  }
  return <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
    <div className="flex items-center justify-between gap-4"><h2 className="font-serif text-xl">Payment Methods</h2><button type="button" disabled={busy} onClick={() => void refresh()} className="text-xs underline disabled:opacity-50">Refresh payment methods</button></div>
    <p className="mt-4 text-sm"><strong>Online Payment (Razorpay): Always enabled</strong></p>
    <div className="mt-4 flex items-center justify-between gap-4"><div><p className="text-sm font-semibold">Cash on Delivery (COD)</p><p className="mt-1 text-xs text-stone-600">{settings ? settings.codEnabled ? 'ENABLED' : 'DISABLED' : busy ? 'Loading COD status…' : 'Status unavailable'}</p></div>
      <button type="button" role="switch" aria-label="Cash on Delivery (COD)" aria-checked={settings?.codEnabled === true} disabled={busy || !settings} onClick={() => void toggle()} className={`relative h-7 w-14 shrink-0 rounded-full disabled:opacity-40 ${settings?.codEnabled ? 'bg-[#625e59]' : 'bg-stone-300'}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white ${settings?.codEnabled ? 'right-1' : 'left-1'}`} /></button></div>
    <p className="mt-3 text-xs text-stone-600">COD orders remain unpaid until collection. This control never disables online payment or changes existing orders.</p>
    {settings && <p className="mt-3 text-xs text-stone-500">Last updated: {settings.updatedAt ? new Date(settings.updatedAt).toLocaleString() : 'Default OFF — not configured'}</p>}
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
  </section>;
}
