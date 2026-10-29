import test from 'node:test';
import assert from 'node:assert/strict';
import { homeCollections, collectionThumbnail } from '../src/utils/homeCollections';
import { normalizeProduct } from '../src/utils/productData';
import { normalizeCategory } from '../src/utils/categoryData';

const category = (name: string, extra = {}) => normalizeCategory({ name, ...extra }, name);
const product = (id: string, category: string, extra = {}) => normalizeProduct({ id, title: id, category, priceINR: 100, ...extra })!;

test('uses active, populated categories in admin order without a six-category limit', () => {
  const categories = Array.from({ length: 9 }, (_, i) => category(`Collection ${i}`, { sortOrder: 9 - i }));
  const products = categories.map(c => product(c.id, c.name));
  const cards = homeCollections([...categories, category('Hidden', { isActive: false }), category('Empty')], [...products, product('hidden', 'Hidden')]);
  assert.deepEqual(cards.map(c => c.id), [...categories].reverse().map(c => c.id));
  assert.equal(homeCollections([category('Inactive products')], [product('inactive', 'Inactive products', { isActive: false })]).length, 0);
});

test('category image wins; otherwise select a deterministic matching public cover', () => {
  const categories = [category('Kurtis', { image: '/category.jpg' }), category('Sarees')];
  const products = [product('z', 'Sarees', { images: ['/z.jpg'] }), product('a', 'Sarees', { images: ['/a.jpg', '/alternate.jpg'] }), product('kurti', 'Kurtis', { images: ['/kurti.jpg'] })];
  const result = homeCollections(categories, products);
  assert.equal(result.find(c => c.name === 'Kurtis')?.image, '/category.jpg');
  assert.equal(result.find(c => c.name === 'Sarees')?.image, '/a.jpg');
  assert.deepEqual(result, homeCollections(categories, [...products].reverse()));
});

test('supports color-only media, skips missing covers and never borrows unrelated images', () => {
  const categories = [category('Kurtis'), category('Sarees'), category('No media')];
  const products = [product('a', 'Sarees'), product('b', 'Sarees', { colors: [{ colorName: 'Blue', colorHex: '#00f', images: ['/blue.jpg'] }] }), product('k', 'Kurtis', { images: ['/kurti.jpg'] }), product('n', 'No media')];
  const cards = homeCollections(categories, products);
  assert.equal(cards.find(c => c.name === 'Sarees')?.image, '/blue.jpg');
  assert.equal(cards.find(c => c.name === 'No media')?.image, '');
});

test('reflects enabled, renamed and reordered snapshots without mutating input', () => {
  const original = [category('Dress Material', { isActive: false })];
  const products = [product('d', 'Dress Material')];
  assert.deepEqual(homeCollections(original, products), []);
  assert.equal(homeCollections([{ ...original[0], isActive: true }], products)[0].name, 'Dress Material');
  assert.equal(original[0].isActive, false);
  const renamed = { ...original[0], name: 'Updated collection', isActive: true };
  assert.equal(homeCollections([renamed], [{ ...products[0], category: renamed.name }])[0].slug, original[0].slug);
  assert.deepEqual(homeCollections([], products), []);
});

test('requests small Cloudinary thumbnails without rewriting signed or transformed sources', () => {
  assert.equal(collectionThumbnail('https://res.cloudinary.com/demo/image/upload/v123/dress.jpg'), 'https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,w_256,h_256,f_auto,q_auto/v123/dress.jpg');
  for (const url of ['', '/local.jpg', 'https://example.com/image/upload/dress.jpg', 'https://res.cloudinary.com/demo/image/upload/w_800,q_auto/dress.jpg', 'https://res.cloudinary.com/demo/image/upload/s--signature--/dress.jpg']) assert.equal(collectionThumbnail(url), url);
});
