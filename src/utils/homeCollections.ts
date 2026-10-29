import type { Product, StoreCategory } from '../types';
import { activeCategories } from './categoryData';
import { productImages } from './productData';

/** Reuse the loaded public catalog; empty categories follow the menu's rules. */
export const homeCollections = (categories: StoreCategory[], products: Product[]) => {
  const images = new Map<string, string>();
  const populated = new Set<string>();
  // Stable across subscription snapshots, regardless of product query order.
  for (const product of [...products].filter(p => p.isActive !== false).sort((a, b) => a.id.localeCompare(b.id))) {
    populated.add(product.category);
    const image = productImages(product)[0];
    if (image && !images.has(product.category)) images.set(product.category, image);
  }
  return activeCategories(categories).filter(category => populated.has(category.name)).map(category => ({
    ...category,
    image: category.image?.trim() || images.get(category.name) || '',
  }));
};

/** Resize ordinary Cloudinary uploads; leave signed/transformed/other URLs intact. */
export const collectionThumbnail = (source: string) => {
  try {
    const url = new URL(source);
    const [prefix, asset] = url.pathname.split('/image/upload/');
    if (url.hostname === 'res.cloudinary.com' && asset && !asset.includes(',') && !/^(?:[a-z]{1,3}_|s--)/.test(asset) && !url.search) {
      url.pathname = `${prefix}/image/upload/c_fill,g_auto,w_256,h_256,f_auto,q_auto/${asset}`;
      return url.href;
    }
  } catch { /* Relative images and empty placeholders keep their original source. */ }
  return source;
};
