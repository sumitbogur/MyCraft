const PRODUCT_STATUSES = Object.freeze({
  DRAFT: 'draft',
  PENDING: 'pending',
  LIVE: 'live',
  REJECTED: 'rejected',
});

const PRODUCT_STATUS_LIST = Object.freeze(Object.values(PRODUCT_STATUSES));

module.exports = { PRODUCT_STATUSES, PRODUCT_STATUS_LIST };
