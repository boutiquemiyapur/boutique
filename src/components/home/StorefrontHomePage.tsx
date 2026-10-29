import { HomeSkeleton } from '../common/Skeleton';
import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HeroBanner } from './HeroBanner';
import { FeaturedGrid } from './FeaturedGrid';
import { CustomTailoringBanner } from './CustomTailoringBanner';
import { ShopByCollection } from './ShopByCollection';

export const StorefrontHomePage: React.FC = () => {
  const { catalogStatus, cmsStatus, showToast } = useStore();
  const [email, setEmail] = useState('');
  const subscribe = (event: React.FormEvent) => { event.preventDefault(); showToast('Thanks for your interest', 'Newsletter delivery is not configured yet.', 'info'); setEmail(''); };
  if (catalogStatus === 'loading' || cmsStatus === 'loading') return <HomeSkeleton />;
  if (catalogStatus === 'error' || cmsStatus === 'error') return <section role="alert" className="px-4 py-20 text-center"><h1 className="font-serif text-3xl">The collection could not be loaded</h1><button onClick={() => window.location.reload()} className="mt-6 underline">Retry</button></section>;
  return <><HeroBanner /><ShopByCollection /><FeaturedGrid /><CustomTailoringBanner /><section className="border-t border-[#ddd7cf] bg-[#2c2926] px-4 py-16 text-[#fffdf9] sm:px-7 sm:py-24"><div className="mx-auto grid max-w-[920px] gap-8 text-center"><div><p className="text-[10px] uppercase tracking-[.24em] text-[#d8c8b7]">AB Collection updates</p><h2 className="mt-3 font-serif text-4xl sm:text-5xl">Stay in the know.</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-stone-300">Newsletter delivery is not connected in this build.</p></div><form onSubmit={subscribe} className="mx-auto flex w-full max-w-xl flex-col gap-2 sm:flex-row"><label className="sr-only" htmlFor="home-newsletter">Email address</label><div className="relative flex-1"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" /><input id="home-newsletter" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="Your email address" className="w-full border border-white/30 bg-transparent py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-stone-400" /></div><button className="bg-[#fffdf9] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[.12em] text-[#2c2926]">Join the list</button></form></div></section></>;
};
