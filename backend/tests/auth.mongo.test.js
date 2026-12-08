const { after, test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const { createApp } = require('../app');
process.env.JWT_SECRET ||= 'test-secret-value-is-long-enough-for-authentication';

const mongoTestUri = process.env.MONGODB_TEST_URI;
let server;

 test('MongoDB unique email index duplicate race returns HTTP 409', { skip: !mongoTestUri }, async () => {
  const databaseName = new URL(mongoTestUri).pathname.slice(1);
  if (!databaseName.toLowerCase().includes('test')) {
    throw new Error('MONGODB_TEST_URI must point to a database whose name includes "test".');
  }

  await mongoose.connect(mongoTestUri);
  await User.init();

  // Hold two registration lookups until both have seen no record, forcing a
  // real unique-index collision during the subsequent MongoDB inserts.
  let lookupCount = 0;
  let releaseLookups;
  const bothLookupsComplete = new Promise((resolve) => { releaseLookups = resolve; });
  const TestUserModel = {
    isValidId: User.isValidId.bind(User),
    create: User.create.bind(User),
    findById: User.findById.bind(User),
    find: User.find.bind(User),
    countDocuments: User.countDocuments.bind(User),
    findOne: async (filter) => {
      const result = await User.findOne(filter);
      lookupCount += 1;
      if (lookupCount === 2) releaseLookups();
      await bothLookupsComplete;
      return result;
    },
  };
  server = createApp({ UserModel: TestUserModel }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  const email = `duplicate-${Date.now()}@example.com`;
  const register = () => fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Mongo Test', email, password: 'password8' }),
  });
  try {
    const responses = await Promise.all([register(), register()]);
    assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
    assert.equal(await User.countDocuments({ email }), 1);
  } finally {
    await User.deleteOne({ email });
  }
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (mongoose.connection.readyState) await mongoose.disconnect();
});