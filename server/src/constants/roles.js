const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  ARTISAN: 'artisan',
  ADMIN: 'admin',
});

const ROLE_LIST = Object.freeze(Object.values(ROLES));

module.exports = { ROLES, ROLE_LIST };
