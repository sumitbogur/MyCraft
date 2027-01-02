/**
 * Single source of truth for Order statuses on the server.
 * Kept in sync with client/src/utils/orderStatus.js TIMELINE_KEYS.
 */
const ORDER_STATUSES = Object.freeze({
  PLACED: 'placed',
  PACKED: 'packed',
  SHIPPED: 'shipped',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

const ORDER_STATUS_LIST = Object.freeze(Object.values(ORDER_STATUSES));

const PAYMENT_STATUSES = Object.freeze({
  PENDING: 'pending',
  PAID_MOCK: 'paid_mock',
});

const PAYMENT_STATUS_LIST = Object.freeze(Object.values(PAYMENT_STATUSES));

module.exports = {
  ORDER_STATUSES,
  ORDER_STATUS_LIST,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LIST,
};
