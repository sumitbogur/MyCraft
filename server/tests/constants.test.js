const test = require('node:test');
const assert = require('node:assert/strict');
const { ROLES, ROLE_LIST } = require('../src/constants/roles');
const { ORDER_STATUSES, ORDER_STATUS_LIST, PAYMENT_STATUS_LIST } = require('../src/constants/orderStatus');
const { PRODUCT_STATUS_LIST } = require('../src/constants/productStatus');

test('roles constants include customer, artisan, and admin', () => {
  assert.deepEqual(ROLE_LIST, ['customer', 'artisan', 'admin']);
  assert.equal(ROLES.CUSTOMER, 'customer');
});

test('order status enum includes out_for_delivery and cancelled', () => {
  assert.ok(ORDER_STATUS_LIST.includes(ORDER_STATUSES.OUT_FOR_DELIVERY));
  assert.ok(ORDER_STATUS_LIST.includes(ORDER_STATUSES.CANCELLED));
  assert.deepEqual(PAYMENT_STATUS_LIST, ['pending', 'paid_mock']);
});

test('product status enum matches workflow', () => {
  assert.deepEqual(PRODUCT_STATUS_LIST, ['draft', 'pending', 'live', 'rejected']);
});
