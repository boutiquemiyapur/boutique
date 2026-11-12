import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPageAnalytics, GA4_MEASUREMENT_ID } from '../src/services/analytics';

function fixture(production = true, origin = 'https://abcollectionbyaadya.in') {
  const location = new URL(origin);
  const scripts: Record<string, unknown>[] = [];
  const browser = { location } as unknown as Window;
  const document = {
    getElementById: () => scripts[0], createElement: () => ({}),
    head: { appendChild: (script: Record<string, unknown>) => scripts.push(script) },
  } as unknown as Document;
  const track = createPageAnalytics(browser, document, production);
  const commands = () => ((browser as Window & { dataLayer?: IArguments[] }).dataLayer || []).map(args => Array.from(args));
  const events = () => commands().filter(args => args[0] === 'event');
  return { track, location, browser, scripts, commands, events };
}

test('one initial view, route/back views, no duplicate rerenders or script loads', () => {
  const f = fixture();
  f.track('/'); f.track('/');
  f.location.pathname = '/shop'; f.track('/shop'); f.track('/shop');
  f.location.pathname = '/'; f.track('/');
  assert.equal(f.events().length, 3);
  assert.equal(f.scripts.length, 1);
  assert.equal(f.scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`);
  assert.equal((f.commands().find(args => args[0] === 'config')![2] as {send_page_view: boolean}).send_page_view, false);
});

test('private deep links and transient home state do not load the tag', () => {
  for (const path of ['/admin', '/checkout', '/account', '/login', '/orders/private-id', '/order-confirmation', '/register', '/forgot-password', '/cart', '/wishlist', '/404']) {
    const f = fixture(); f.location.pathname = path; f.track('/'); f.track(path);
    assert.equal(f.scripts.length, 0); assert.equal(f.events().length, 0);
  }
});

test('URLs are stripped of search/fragment and no dynamic title/referrer is sent', () => {
  const f = fixture(); f.location.pathname = '/shop';
  f.location.search = '?email=private@example.invalid'; f.location.hash = '#private-token';
  f.track('/shop?search=private#token');
  const event = f.events()[0][2] as Record<string, string>;
  assert.equal(event.page_location, 'https://abcollectionbyaadya.in/shop');
  assert.equal(event.page_referrer, '');
  assert.doesNotMatch(JSON.stringify(f.commands()), /private|token|email|search/);
});

test('private navigation disables collection; public return counts again', () => {
  const f = fixture(); f.track('/'); f.location.pathname = '/account'; f.track('/account');
  assert.equal((f.browser as unknown as Record<string, boolean>)[`ga-disable-${GA4_MEASUREMENT_ID}`], true);
  assert.equal(f.events().length, 1);
  f.location.pathname = '/'; f.track('/'); assert.equal(f.events().length, 2);
});

test('dev, previews and other domains never initialize analytics', () => {
  for (const [prod, origin] of [[false, 'https://abcollectionbyaadya.in'], [true, 'http://localhost:3000'], [true, 'https://boutique-preview.vercel.app'], [true, 'https://example.com']] as const) {
    const f = fixture(prod, origin); f.track('/'); assert.equal(f.scripts.length, 0);
  }
  const f = fixture(true, 'https://www.abcollectionbyaadya.in'); f.track('/'); assert.equal(f.events().length, 1);
});
