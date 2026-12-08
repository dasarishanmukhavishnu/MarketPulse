const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const Company = require('../models/Company');
const { createApp } = require('../app');
const { issueToken } = require('../services/authService');

const mongoTestUri = process.env.MONGODB_TEST_URI;
process.env.JWT_SECRET ||= 'company-integration-test-secret-long-enough';

test('MongoDB company access, archive rules, assignments, updates, and pagination', { skip: !mongoTestUri }, async (t) => {
  const databaseName = new URL(mongoTestUri).pathname.slice(1);
  if (!databaseName.toLowerCase().includes('test')) throw new Error('MONGODB_TEST_URI must point to a database whose name includes "test".');

  await mongoose.connect(mongoTestUri);
  await Promise.all([User.init(), Company.init()]);
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const emailPrefix = `company-${suffix}-`;
  const companyPrefix = `Task 02 ${suffix} `;
  const roles = ['admin', 'sales_manager', 'sales_representative', 'sales_representative', 'marketing_manager'];
  const users = {};
  let server;
  const companyIds = [];
  try {
    for (const [index, role] of roles.entries()) {
      const key = ['admin', 'manager', 'rep', 'otherRep', 'marketer'][index];
      users[key] = await User.create({ name: key, email: `${emailPrefix}${key}@example.test`, password: 'company-test-password8', role, isActive: true });
    }
    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    async function call(as, path, method = 'GET', body) {
      const response = await fetch(`${origin}${path}`, {
        method,
        headers: { Cookie: `accessToken=${issueToken(users[as])}`, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: response.status, json: await response.json() };
    }
    async function create(as, name, extra = {}) {
      const response = await call(as, '/api/companies', 'POST', { name: `${companyPrefix}${name}`, companySize: 'Medium', ...extra });
      assert.equal(response.status, 201, JSON.stringify(response.json));
      const company = response.json.data.company;
      companyIds.push(company._id);
      return company;
    }

    await t.test('Admin and Sales Manager can manage and view companies', async () => {
      const adminCompany = await create('admin', 'Admin-created');
      const managerCompany = await create('manager', 'Manager-created');
      assert.equal(adminCompany.createdBy, String(users.admin._id));
      assert.equal(managerCompany.createdBy, String(users.manager._id));
      assert.equal((await call('admin', `/api/companies?search=${encodeURIComponent(companyPrefix)}`)).json.data.pagination.total, 2);
      assert.equal((await call('manager', `/api/companies/${adminCompany._id}`)).status, 200);
      assert.equal((await call('manager', `/api/companies/${managerCompany._id}`, 'PUT', { industry: 'Updated by manager' })).status, 200);
    });

    const assigned = await create('admin', 'Assigned', { location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' }, website: 'https://company.example', industry: 'Jewellery', employeeCount: 25, annualRevenue: 1000 });
    const unassigned = await create('admin', 'Unassigned');
    const anotherRepCompany = await create('admin', 'Other representative');
    await call('manager', `/api/companies/${assigned._id}/assignment`, 'PATCH', { assignedTo: String(users.rep._id) });
    await call('manager', `/api/companies/${anotherRepCompany._id}/assignment`, 'PATCH', { assignedTo: String(users.otherRep._id) });

    await t.test('Sales Representative sees only assigned companies, not unassigned or other assignments', async () => {
      const listing = await call('rep', '/api/companies');
      assert.equal(listing.status, 200);
      assert.deepEqual(listing.json.data.companies.map((company) => company._id), [String(assigned._id)]);
      assert.equal((await call('rep', `/api/companies/${assigned._id}`)).status, 200);
      assert.equal((await call('rep', `/api/companies/${unassigned._id}`)).status, 404);
      assert.equal((await call('rep', `/api/companies/${anotherRepCompany._id}`)).status, 404);
    });

    await t.test('deactivating an assigned representative preserves the existing assignment', async () => {
      await User.updateOne({ _id: users.rep._id }, { $set: { isActive: false } });
      const persisted = await Company.findById(assigned._id);
      assert.equal(String(persisted.assignedTo), String(users.rep._id));
      const denied = await call('manager', `/api/companies/${unassigned._id}/assignment`, 'PATCH', { assignedTo: String(users.rep._id) });
      assert.equal(denied.status, 400);
      await User.updateOne({ _id: users.rep._id }, { $set: { isActive: true } });
    });

    await t.test('Marketing Manager can read active companies and cannot modify them', async () => {
      assert.equal((await call('marketer', `/api/companies?search=${encodeURIComponent(companyPrefix)}`)).json.data.pagination.total, 5);
      assert.equal((await call('marketer', `/api/companies/${assigned._id}`)).status, 200);
      assert.equal((await call('marketer', `/api/companies/${assigned._id}`, 'PUT', { name: 'Changed' })).status, 403);
      assert.equal((await call('marketer', `/api/companies/${assigned._id}/assignment`, 'PATCH', { assignedTo: null })).status, 403);
      assert.equal((await call('marketer', `/api/companies/${assigned._id}/archive`, 'PATCH', {})).status, 403);
    });

    await t.test('archived records are hidden and cannot be edited or reassigned until restored', async () => {
      const archived = await call('admin', `/api/companies/${assigned._id}/archive`, 'PATCH', {});
      assert.equal(archived.status, 200);
      const archivedAt = archived.json.data.company.archivedAt;
      assert.ok(archivedAt);
      assert.equal((await call('admin', `/api/companies?search=${encodeURIComponent(companyPrefix)}`)).json.data.pagination.total, 4);
      assert.equal((await call('manager', `/api/companies/${assigned._id}`)).status, 404);
      assert.equal((await call('rep', `/api/companies/${assigned._id}`)).status, 404);
      assert.equal((await call('marketer', `/api/companies/${assigned._id}`)).status, 404);
      for (const role of ['admin', 'manager']) {
        const visible = await call(role, `/api/companies?includeArchived=true&search=${encodeURIComponent(companyPrefix)}`);
        assert.equal(visible.json.data.pagination.total, 5);
        assert.equal((await call(role, `/api/companies/${assigned._id}?includeArchived=true`)).status, 200);
        assert.equal((await call(role, `/api/companies/${assigned._id}`, 'PUT', { industry: 'Blocked' })).status, 409);
        assert.equal((await call(role, `/api/companies/${assigned._id}/assignment`, 'PATCH', { assignedTo: null })).status, 409);
      }
      assert.equal((await call('marketer', '/api/companies?includeArchived=true')).status, 403);
      assert.equal((await call('admin', `/api/companies/${assigned._id}/archive`, 'PATCH', {})).json.data.company.archivedAt, archivedAt);
      const restored = await call('manager', `/api/companies/${assigned._id}/restore`, 'PATCH', {});
      assert.equal(restored.status, 200);
      assert.equal(restored.json.data.company.archivedAt, null);
      assert.equal((await call('admin', `/api/companies/${assigned._id}/restore`, 'PATCH', {})).status, 200);
      assert.equal(String((await Company.findById(assigned._id)).assignedTo), String(users.rep._id));
    });

    await t.test('optional values clear explicitly and partial location updates preserve omitted fields', async () => {
      const partial = await call('manager', `/api/companies/${assigned._id}`, 'PUT', { location: { city: 'Pune' } });
      assert.equal(partial.status, 200);
      assert.deepEqual(partial.json.data.company.location, { city: 'Pune', state: 'Maharashtra', country: 'India' });
      const cleared = await call('admin', `/api/companies/${assigned._id}`, 'PUT', { location: { city: null }, website: null, industry: '', employeeCount: null, annualRevenue: null });
      assert.equal(cleared.status, 200);
      assert.equal(cleared.json.data.company.location.city, undefined);
      assert.equal(cleared.json.data.company.location.state, 'Maharashtra');
      assert.equal(cleared.json.data.company.website, undefined);
      assert.equal(cleared.json.data.company.industry, undefined);
      assert.equal(cleared.json.data.company.employeeCount, undefined);
      assert.equal(cleared.json.data.company.annualRevenue, undefined);
    });

    await t.test('pagination rejects page values that would make skip unsafe', async () => {
      for (const query of ['page=9007199254740991&limit=100', 'page=90071992547411&limit=100']) {
        assert.equal((await call('admin', `/api/companies?${query}`)).status, 400);
      }
      const maximumSafeOffset = await call('admin', '/api/companies?page=90071992547410&limit=99');
      assert.equal(maximumSafeOffset.status, 200);
      assert.ok(Number.isSafeInteger((maximumSafeOffset.json.data.pagination.page - 1) * maximumSafeOffset.json.data.pagination.limit));
    });
  } finally {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (companyIds.length) await Company.deleteMany({ _id: { $in: companyIds } });
    await User.deleteMany({ email: { $regex: `^${emailPrefix}` } });
    if (mongoose.connection.readyState) await mongoose.disconnect();
  }
});
