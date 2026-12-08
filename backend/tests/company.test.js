const { after, before, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');
const { issueToken } = require('../services/authService');
const users = new Map();
const companies = new Map();
let server;
let origin;
let companySerial = 1;

function valueAt(document, path) { return path.split('.').reduce((value, key) => value?.[key], document); }
function same(left, right) { return String(left?._id ?? left) === String(right?._id ?? right); }
function matches(document, filter) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = valueAt(document, key);
    if (expected && expected.$regex) return expected.$regex.test(actual || '');
    return same(actual, expected);
  });
}
class Query {
  constructor(value) { this.value = value; }
  sort(spec) {
    const entries = Object.entries(spec);
    if (Array.isArray(this.value)) this.value.sort((a, b) => {
      for (const [field, direction] of entries) {
        const left = valueAt(a, field); const right = valueAt(b, field);
        const comparison = left instanceof Date && right instanceof Date ? left - right : String(left ?? '').localeCompare(String(right ?? ''));
        if (comparison) return comparison * direction;
      }
      return 0;
    });
    return this;
  }
  skip(count) { if (Array.isArray(this.value)) this.value = this.value.slice(count); return this; }
  limit(count) { if (Array.isArray(this.value)) this.value = this.value.slice(0, count); return this; }
  populate() { return this; }
  then(resolve, reject) { return Promise.resolve(this.value).then(resolve, reject); }
}
class CompanyDocument {
  constructor(data) {
    Object.assign(this, { intentScore: 0, intentClassification: 'Low Intent', status: 'Prospect', assignedTo: null, isArchived: false, archivedAt: null, location: {}, ...data });
    this._id ||= (companySerial++).toString(16).padStart(24, '0');
    this.createdAt ||= new Date(Date.now() + companySerial);
    this.updatedAt ||= this.createdAt;
  }
  async save() { this.updatedAt = new Date(); companies.set(String(this._id), this); return this; }
}
const CompanyModel = {
  isValidId: (id) => /^[a-f\d]{24}$/i.test(id),
  create: async (data) => new CompanyDocument(data).save(),
  find: (filter) => new Query([...companies.values()].filter((company) => matches(company, filter))),
  findOne: (filter) => new Query([...companies.values()].find((company) => matches(company, filter)) || null),
  findById: (id) => new Query(companies.get(String(id)) || null),
  countDocuments: async (filter) => [...companies.values()].filter((company) => matches(company, filter)).length,
};
const UserModel = {
  isValidId: (id) => /^[a-f\d]{24}$/i.test(id),
  findById: (id) => new Query(users.get(String(id)) || null),
  find: (filter) => new Query([...users.values()].filter((user) => matches(user, filter))),
};
const userIds = {
  admin: '000000000000000000000001',
  manager: '000000000000000000000002',
  rep: '000000000000000000000003',
  otherRep: '000000000000000000000004',
  inactiveRep: '000000000000000000000005',
  marketer: '000000000000000000000006',
};
function seedUsers() {
  const entries = [
    ['admin', 'admin', true], ['manager', 'sales_manager', true], ['rep', 'sales_representative', true],
    ['otherRep', 'sales_representative', true], ['inactiveRep', 'sales_representative', false], ['marketer', 'marketing_manager', true],
  ];
  for (const [key, role, isActive] of entries) users.set(userIds[key], { _id: userIds[key], name: key, email: `${key}@example.com`, role, isActive });
}
async function request(role, path, { method = 'GET', body, auth = true } = {}) {
  const user = users.get(userIds[role]);
  const response = await fetch(`${origin}${path}`, {
    method,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(auth && user ? { Cookie: `accessToken=${issueToken(user)}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, json: await response.json() };
}
const companyBody = (name, values = {}) => ({ name, companySize: 'Medium', ...values });
async function createCompany(role, name, values = {}) {
  const result = await request(role, '/api/companies', { method: 'POST', body: companyBody(name, values) });
  assert.equal(result.status, 201, JSON.stringify(result.json));
  return result.json.data.company;
}

before(async () => {
  process.env.JWT_SECRET = 'company-tests-use-a-safe-secret-long-enough';
  server = createApp({ UserModel, CompanyModel }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(() => { users.clear(); companies.clear(); companySerial = 1; seedUsers(); });
after(async () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));

test('Admin creates and updates a company with server-owned fields', async () => {
const optionalWebsite = await request('admin', '/api/companies', { method: 'POST', body: companyBody('Optional Website', { website: null }) });
  assert.equal(optionalWebsite.status, 201);
  const result = await request('admin', '/api/companies', { method: 'POST', body: companyBody('  Northstar  ', { website: 'https://northstar.example', industry: 'Jewellery', location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' }, employeeCount: 12, annualRevenue: 2500000 }) });
  assert.equal(result.status, 201);
  const { company } = result.json.data;
  assert.equal(company.name, 'Northstar');
  assert.equal(company.createdBy, userIds.admin);
  assert.equal(company.status, 'Prospect');
  assert.equal(company.intentScore, 0);
  assert.equal(company.intentClassification, 'Low Intent');
  assert.equal(company.assignedTo, null);
  assert.equal(company.isArchived, false);
  assert.equal(company.archivedAt, null);
  const updated = await request('admin', `/api/companies/${company._id}`, { method: 'PUT', body: { industry: 'Manufacturing' } });
  assert.equal(updated.status, 200);
  assert.equal(updated.json.data.company.createdBy, userIds.admin);
  assert.equal(updated.json.data.company.industry, 'Manufacturing');
  for (const field of ['intentScore', 'intentClassification', 'createdBy', 'createdAt', 'updatedAt', 'isArchived', 'archivedAt', 'assignedTo']) {
    const denied = await request('admin', `/api/companies/${company._id}`, { method: 'PUT', body: { [field]: field === 'isArchived' ? true : 'tampered' } });
    assert.equal(denied.status, 400, field);
  }
});

test('company filters, search, sorting, pagination and stable counts are server-side', async () => {
  await createCompany('manager', 'Alpha Metal', { industry: 'Jewellery', location: { city: 'Mumbai', country: 'India' }, companySize: 'Large', annualRevenue: 300 });
  await createCompany('manager', 'Alpha Gems', { industry: 'Jewellery', location: { city: 'Pune', country: 'India' }, companySize: 'Small', annualRevenue: 100 });
  await createCompany('manager', 'Beta Foods', { industry: 'Food', location: { city: 'Mumbai', country: 'India' }, companySize: 'Large', annualRevenue: 200 });
  const matched = await request('admin', '/api/companies?search=Alpha&industry=Jewellery&city=Mumbai&country=India&companySize=Large&status=Prospect&sortBy=annualRevenue&sortOrder=asc&page=1&limit=1');
  assert.equal(matched.status, 200);
  assert.equal(matched.json.data.companies.length, 1);
  assert.equal(matched.json.data.companies[0].name, 'Alpha Metal');
  assert.deepEqual(matched.json.data.pagination, { page: 1, limit: 1, total: 1, totalPages: 1, hasNext: false, hasPrevious: false });
  const secondPage = await request('manager', '/api/companies?sortBy=name&sortOrder=asc&page=2&limit=1');
  assert.equal(secondPage.json.data.pagination.total, 3);
  assert.equal(secondPage.json.data.companies[0].name, 'Alpha Metal', JSON.stringify(secondPage.json));
  const escaped = await request('admin', '/api/companies?search=Alpha%20%2A');
  assert.equal(escaped.json.data.pagination.total, 0);
});

test('list query rejects invalid paging, enums, sort options and extra query operators', async () => {
  for (const suffix of ['page=0', 'limit=101', 'sortBy=password', 'sortOrder=sideways', 'status=Unknown', 'companySize=Huge', 'filter[$ne]=x']) {
    const result = await request('admin', `/api/companies?${suffix}`);
    assert.equal(result.status, 400, suffix);
  }
});

test('Sales Representatives can only list and read assigned active companies', async () => {
  const assigned = await createCompany('admin', 'Rep One');
  await request('admin', `/api/companies/${assigned._id}/assignment`, { method: 'PATCH', body: { assignedTo: userIds.rep } });
  const other = await createCompany('admin', 'Rep Two');
  await request('admin', `/api/companies/${other._id}/assignment`, { method: 'PATCH', body: { assignedTo: userIds.otherRep } });
  const listing = await request('rep', '/api/companies');
  assert.equal(listing.json.data.pagination.total, 1);
  assert.equal(listing.json.data.companies[0]._id, assigned._id);
  assert.equal((await request('rep', `/api/companies/${other._id}`)).status, 404);
  assert.equal((await request('rep', '/api/companies', { method: 'POST', body: companyBody('Blocked') })).status, 403);
  assert.equal((await request('rep', `/api/companies/${assigned._id}`, { method: 'PUT', body: { name: 'Tampered' } })).status, 403);
  assert.equal((await request('rep', `/api/companies/${assigned._id}/assignment`, { method: 'PATCH', body: { assignedTo: null } })).status, 403);
  assert.equal((await request('rep', `/api/companies/${assigned._id}/archive`, { method: 'PATCH' })).status, 403);
  assert.equal((await request('rep', `/api/companies/${assigned._id}/restore`, { method: 'PATCH' })).status, 403);
  assert.equal((await request('rep', '/api/companies?includeArchived=true')).status, 403);
});

test('Marketing Managers have read-only access to non-archived companies', async () => {
  const active = await createCompany('admin', 'Active Target');
  const archived = await createCompany('admin', 'Old Target');
  await request('admin', `/api/companies/${archived._id}/archive`, { method: 'PATCH' });
  assert.equal((await request('marketer', '/api/companies')).json.data.pagination.total, 1);
  assert.equal((await request('marketer', `/api/companies/${active._id}`)).status, 200);
  assert.equal((await request('marketer', `/api/companies/${archived._id}`)).status, 404);
  assert.equal((await request('marketer', '/api/companies?includeArchived=true')).status, 403);
  assert.equal((await request('marketer', '/api/companies', { method: 'POST', body: companyBody('Blocked') })).status, 403);
  assert.equal((await request('marketer', `/api/companies/${active._id}`, { method: 'PUT', body: { name: 'Tampered' } })).status, 403);
  assert.equal((await request('marketer', `/api/companies/${active._id}/assignment`, { method: 'PATCH', body: { assignedTo: null } })).status, 403);
  assert.equal((await request('marketer', `/api/companies/${active._id}/archive`, { method: 'PATCH' })).status, 403);
});

test('Admin and Sales Manager can list archived records only when explicitly requested', async () => {
  const company = await createCompany('manager', 'Archived Company');
  await request('manager', `/api/companies/${company._id}/archive`, { method: 'PATCH' });
  for (const role of ['admin', 'manager']) {
    assert.equal((await request(role, '/api/companies')).json.data.pagination.total, 0);
    const archivedList = await request(role, '/api/companies?includeArchived=true');
    assert.equal(archivedList.status, 200);
    assert.equal(archivedList.json.data.pagination.total, 1);
    assert.equal((await request(role, `/api/companies/${company._id}?includeArchived=true`)).status, 200);
  }
});

test('assignment permits active Sales Representatives only and supports unassignment', async () => {
  const company = await createCompany('admin', 'Assignment Target');
  const active = await request('manager', '/api/users/assignable');
  assert.equal(active.status, 200);
  assert.deepEqual(active.json.data.users.map((user) => user._id).sort(), [userIds.otherRep, userIds.rep].sort());
  const assigned = await request('manager', `/api/companies/${company._id}/assignment`, { method: 'PATCH', body: { assignedTo: userIds.rep } });
  assert.equal(assigned.status, 200);
  assert.equal(assigned.json.data.company.assignedTo, userIds.rep);
  assert.equal(assigned.json.data.company.createdBy, userIds.admin);
  const unassigned = await request('admin', `/api/companies/${company._id}/assignment`, { method: 'PATCH', body: { assignedTo: null } });
  assert.equal(unassigned.json.data.company.assignedTo, null);
  for (const assignedTo of [userIds.inactiveRep, userIds.manager, '000000000000000000000099']) {
    const result = await request('manager', `/api/companies/${company._id}/assignment`, { method: 'PATCH', body: { assignedTo } });
    assert.equal(result.status, assignedTo.endsWith('99') ? 404 : 400);
  }
  assert.equal((await request('manager', `/api/companies/${company._id}/assignment`, { method: 'PATCH', body: { assignedTo: 'bad-id' } })).status, 400);
  assert.equal((await request('manager', `/api/companies/${company._id}/assignment`, { method: 'PATCH', body: { assignedTo: null, createdBy: userIds.manager } })).status, 400);
  assert.equal((await request('marketer', '/api/users/assignable')).status, 403);
});

test('archive and restore are idempotent and preserve the company record', async () => {
const company = await createCompany('manager', 'Preserved Company', { annualRevenue: 500 });
  const managerUpdate = await request('manager', `/api/companies/${company._id}`, { method: 'PUT', body: { industry: 'Approved update' } });
  assert.equal(managerUpdate.status, 200);
  const createdAt = company.createdAt;
  const archive1 = await request('admin', `/api/companies/${company._id}/archive`, { method: 'PATCH' });
  const archivedAt = archive1.json.data.company.archivedAt;
  assert.equal(archive1.json.data.company.isArchived, true);
  assert.ok(archivedAt);
  const archive2 = await request('manager', `/api/companies/${company._id}/archive`, { method: 'PATCH' });
  assert.equal(archive2.json.data.company.archivedAt, archivedAt);
  assert.equal(companies.has(company._id), true);
  const restored = await request('manager', `/api/companies/${company._id}/restore`, { method: 'PATCH' });
  assert.equal(restored.json.data.company.isArchived, false);
  assert.equal(restored.json.data.company.archivedAt, null);
  assert.equal(restored.json.data.company.createdAt, createdAt);
  assert.equal(restored.json.data.company.annualRevenue, 500);
  assert.equal(restored.json.data.company.industry, 'Approved update');
  assert.equal((await request('manager', `/api/companies/${company._id}/restore`, { method: 'PATCH' })).status, 200);
  assert.equal((await request('admin', `/api/companies/${company._id}`, { method: 'DELETE' })).status, 404);
});

test('company IDs, required fields and assignment-only routes are validated', async () => {
  assert.equal((await request('admin', '/api/companies', { method: 'POST', body: { name: 'Missing size' } })).status, 400);
  assert.equal((await request('admin', '/api/companies', { method: 'POST', body: companyBody('Bad site', { website: 'not a url' }) })).status, 400);
  assert.equal((await request('admin', '/api/companies', { method: 'POST', body: companyBody('Bad count', { employeeCount: 1.5 }) })).status, 400);
  assert.equal((await request('admin', '/api/companies', { method: 'POST', body: companyBody('Bad revenue', { annualRevenue: -1 }) })).status, 400);
  assert.equal((await request('admin', '/api/companies/nope')).status, 400);
  assert.equal((await request('admin', '/api/companies/000000000000000000000099')).status, 404);
  assert.equal((await request('admin', '/api/companies/000000000000000000000099/archive', { method: 'PATCH', body: { isArchived: true } })).status, 400);
  assert.equal((await request('admin', '/api/companies', { auth: false })).status, 401);
});