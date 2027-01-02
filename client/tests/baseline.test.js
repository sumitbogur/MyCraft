import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/locales/en.js';
import kn from '../src/i18n/locales/kn.js';
import hi from '../src/i18n/locales/hi.js';
import {
  canCancelOrder,
  formatINR,
  formatOrderId,
  getCancelHoursRemaining,
  getOrderFilterCategory,
  getOrderStatusLabel,
  TIMELINE_KEYS,
} from '../src/utils/orderStatus.js';

test('i18n locales en, kn, and hi have exact key parity', () => {
  const enKeys = Object.keys(en).sort();
  const knKeys = Object.keys(kn).sort();
  const hiKeys = Object.keys(hi).sort();

  assert.deepEqual(knKeys, enKeys, 'Kannada locale keys must match English keys');
  assert.deepEqual(hiKeys, enKeys, 'Hindi locale keys must match English keys');
  assert.ok(enKeys.length > 300, 'Expected full translation dictionary');
});

test('formatOrderId returns uppercase 6-char short code with #', () => {
  assert.equal(formatOrderId('6776a1b2c3d4e5f6a7b8c9d0'), '#B8C9D0');
  assert.equal(formatOrderId('abc123'), '#ABC123');
  assert.equal(formatOrderId(''), '');
});

test('formatINR formats Indian currency amounts', () => {
  assert.equal(formatINR(1102), '₹1,102');
  assert.equal(formatINR(0), '₹0');
});

test('getOrderStatusLabel returns localized labels', () => {
  assert.equal(getOrderStatusLabel('placed', 'en'), 'Order placed');
  assert.equal(getOrderStatusLabel('cancelled', 'kn'), 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ');
  assert.equal(getOrderStatusLabel('delivered', 'hi'), 'डिलीवर हो गया');
});

test('getOrderFilterCategory maps statuses to filter buckets', () => {
  assert.equal(getOrderFilterCategory('placed'), 'in_progress');
  assert.equal(getOrderFilterCategory('out_for_delivery'), 'in_progress');
  assert.equal(getOrderFilterCategory('delivered'), 'delivered');
  assert.equal(getOrderFilterCategory('cancelled'), 'cancelled');
});

test('canCancelOrder enforces 48-hour window and blocks delivered/cancelled', () => {
  const now = Date.now();
  assert.equal(canCancelOrder({ status: 'placed', createdAt: new Date(now - 2 * 3600e3).toISOString() }), true);
  assert.equal(canCancelOrder({ status: 'placed', createdAt: new Date(now - 49 * 3600e3).toISOString() }), false);
  assert.equal(canCancelOrder({ status: 'delivered', createdAt: new Date(now - 1 * 3600e3).toISOString() }), false);
  assert.equal(canCancelOrder({ status: 'cancelled', createdAt: new Date(now - 1 * 3600e3).toISOString() }), false);
  assert.ok(getCancelHoursRemaining({ createdAt: new Date(now - 24 * 3600e3).toISOString() }) >= 23);
  assert.equal(getCancelHoursRemaining({ createdAt: new Date(now - 60 * 3600e3).toISOString() }), 0);
});

test('TIMELINE_KEYS includes out_for_delivery', () => {
  assert.ok(TIMELINE_KEYS.includes('out_for_delivery'));
});
