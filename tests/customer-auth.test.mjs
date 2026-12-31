import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authDestination, authSettings, indianMobile, sameStoreOrigin } from '../lib/auth-config.mjs';
import { authorisedOrder } from '../lib/orders.mjs';

test('normalizes Indian mobile numbers and restricts return paths', () => {
  assert.equal(indianMobile('98765 43210'), '+919876543210');
  assert.equal(indianMobile('+91-9876543210'), '+919876543210');
  assert.equal(indianMobile('919876543210'), '+919876543210');
  assert.equal(indianMobile('+1 9876543210'), null);
  assert.equal(indianMobile('5987654321'), null);
  assert.equal(authDestination('/checkout/confirmation'), '/checkout/confirmation');
  assert.equal(authDestination('//other.example/checkout'), '/account');
  assert.equal(authDestination(['/checkout']), '/account');
});

test('requires secure production auth configuration and an approved request origin', () => {
  const config = {
    NODE_ENV: 'production', SUPABASE_AUTH_URL: 'https://sivren.supabase.co',
    SUPABASE_AUTH_PUBLISHABLE_KEY: 'sb_publishable_test', TURNSTILE_SITE_KEY: 'test-site-key'
  };
  assert.equal(authSettings(config).enabled, true);
  assert.equal(authSettings({ ...config, TURNSTILE_SITE_KEY: '' }).enabled, false);
  assert.equal(authSettings({ ...config, SUPABASE_AUTH_URL: 'http://localhost:54321' }).enabled, false);
  assert.equal(authSettings({ ...config, SUPABASE_AUTH_PUBLISHABLE_KEY: 'sb_secret_test' }).enabled, false);

  const site = 'https://sivren.example';
  const request = (origin, target = site) => new Request(`${target}/api/auth`, { headers: origin ? { origin } : {} });
  assert.equal(sameStoreOrigin(request(site), site, true), true);
  assert.equal(sameStoreOrigin(request('https://outside.example'), site, true), false);
  assert.equal(sameStoreOrigin(request(null), site, true), false);
  assert.equal(sameStoreOrigin(request('http://localhost:3000', 'http://localhost:3000'), site, false), true);
  assert.equal(sameStoreOrigin(request('http://127.0.0.1:3000', 'http://localhost:3000'), site, false), true);
  assert.equal(sameStoreOrigin(request('http://localhost:3001', 'http://localhost:3000'), site, false), false);
  assert.equal(sameStoreOrigin(request('http://localhost:3000', 'http://localhost:3000'), site, true), false);
});

test('order status rejects a guest without legacy access before querying the database', async () => {
  await assert.rejects(authorisedOrder('2c6189fb-72b1-4b43-823b-b436bc2b538e', null, null), { status: 401 });
  await assert.rejects(authorisedOrder('invalid', 'a'.repeat(64), null), { status: 404 });
});
