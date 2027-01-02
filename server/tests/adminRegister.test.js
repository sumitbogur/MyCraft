const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { getAdminRegisterConfig, register } = require('../src/controllers/authController');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const k of Object.keys(saved)) {
        if (saved[k] === undefined) delete process.env[k];
        else process.env[k] = saved[k];
      }
    });
}

function withMockedUserDb(fn) {
  const origReady = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origFindOne = User.findOne;
  const origCreate = User.create;

  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
  User.findOne = async () => null;
  User.create = async (doc) => ({ _id: 'mock-admin-id', ...doc });

  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (origReady) Object.defineProperty(mongoose.connection, 'readyState', origReady);
      else delete mongoose.connection.readyState;
      User.findOne = origFindOne;
      User.create = origCreate;
    });
}

test('admin register config always requires invite code verification', () => {
  const res = mockRes();
  getAdminRegisterConfig({}, res);
  assert.deepEqual(res.body, { inviteCodeRequired: true });
});

test('development: admin registration rejects missing/wrong invite code and accepts valid code', async () => {
  await withEnv({ NODE_ENV: 'development', JWT_SECRET: 'test-secret', ADMIN_INVITE_CODE: 'DEV-INVITE-42' }, async () => {
    await withMockedUserDb(async () => {
      const missingRes = mockRes();
      await register(
        { body: { name: 'Dev Admin', email: 'd1@example.com', password: 'password123', role: 'admin' } },
        missingRes
      );
      assert.equal(missingRes.statusCode, 403);

      const wrongRes = mockRes();
      await register(
        { body: { name: 'Dev Admin', email: 'd2@example.com', password: 'password123', role: 'admin', inviteCode: 'WRONG' } },
        wrongRes
      );
      assert.equal(wrongRes.statusCode, 403);

      const okRes = mockRes();
      await register(
        { body: { name: 'Dev Admin', email: 'd3@example.com', password: 'password123', role: 'admin', inviteCode: 'DEV-INVITE-42' } },
        okRes
      );
      assert.equal(okRes.statusCode, 201);
      assert.equal(okRes.body.user.role, 'admin');
      assert.ok(okRes.body.token);
    });
  });
});

test('fails closed (403) when ADMIN_INVITE_CODE is not configured', async () => {
  await withEnv({ NODE_ENV: 'production', JWT_SECRET: 'test-secret', ADMIN_INVITE_CODE: undefined }, async () => {
    await withMockedUserDb(async () => {
      const res = mockRes();
      await register(
        { body: { name: 'No Env Admin', email: 'n1@example.com', password: 'password123', role: 'admin', inviteCode: 'ANY' } },
        res
      );
      assert.equal(res.statusCode, 403);
    });
  });
});
