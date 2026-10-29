import React, { useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { homeCollections, collectionThumbnail } from '../../utils/homeCollections';
import { ProductImage } from '../common/ProductImage';
import { CollectionRowSkeleton } from '../common/Skeleton';

export const ShopByCollection: React.FC = () => {
  const { categories, products, categoryStatus, navigate, setFilters } = useStore();
  const collections = useMemo(() => homeCollections(categories, products), [categories, products]);
  const row = useRef<HTMLUListElement>(null);
  if (categoryStatus === 'loading') return <div className="home-collections" role="status" aria-label="Loading collections" aria-busy="true"><CollectionRowSkeleton /></div>;
  if (categoryStatus === 'error') return null;
  if (!collections.length) return null;

  const scroll = (direction: number) => row.current?.scrollBy({
    left: direction * row.current.clientWidth * 0.75,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });

  return <section aria-labelledby="home-collections-heading" className="home-collections border-b border-[#e5ddce] bg-[#f8f5ee]">
    <div className="mx-auto max-w-[1440px] px-4 pb-3 pt-7 sm:px-7 sm:pb-4 sm:pt-9 lg:pb-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="home-collections-heading" className="text-base font-semibold text-[#102847] sm:text-xl">Shop by Collection</h2>
        <span className="flex items-center gap-1.5 text-[10px] text-stone-600 sm:text-xs lg:hidden">Swipe to explore <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></span>
        <div className="hidden gap-2 lg:flex">
          <button type="button" aria-label="Previous collections" onClick={() => scroll(-1)} className="grid h-9 w-9 place-items-center border border-[#b69755]/60 text-[#102847] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"><ArrowLeft aria-hidden="true" className="h-4 w-4" /></button>
          <button type="button" aria-label="Next collections" onClick={() => scroll(1)} className="grid h-9 w-9 place-items-center border border-[#b69755]/60 text-[#102847] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"><ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
        </div>
      </div>
      <ul ref={row} aria-label="Browse collections" tabIndex={0} className="collection-scroll flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain pb-1 pt-1 focus-visible:outline-2 focus-visible:outline-[#17335c] sm:gap-4">
        {collections.map(category => <li key={category.id} className="w-[104px] shrink-0 snap-start sm:w-28 lg:w-32">
          <a href={`/collections/${category.slug}`} title={category.name} onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setFilters(current => ({ ...current, category: category.name, searchQuery: '' }));
            navigate('shop');
            window.history.replaceState({}, '', `/collections/${category.slug}`);
          }} className="group block text-center text-[#102847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17335c]">
            <span className="block aspect-square overflow-hidden rounded-xl border border-[#b69755]/60 bg-[#fffdf8] p-1 transition-colors group-hover:border-[#17335c]">
              <ProductImage src={collectionThumbnail(category.image)} alt="" aria-hidden="true" width={256} height={256} loading="lazy" className="h-full w-full rounded-lg object-cover" />
            </span>
            <span className="mt-2 line-clamp-2 min-h-10 break-words px-0.5 text-xs leading-5 sm:text-sm">{category.name}</span>
          </a>
        </li>)}
      </ul>
    </div>
  </section>;
};
