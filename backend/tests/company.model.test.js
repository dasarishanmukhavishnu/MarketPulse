const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Company = require('../models/Company');

const creator = new mongoose.Types.ObjectId();

async function invalidCompany(overrides) {
  const company = new Company({ name: 'Test Company', companySize: 'Small', createdBy: creator, ...overrides });
  await assert.rejects(company.validate(), { name: 'ValidationError' });
}

test('Company defaults, name trimming, references, and timestamps are configured', () => {
  const company = new Company({ name: '  Example  ', companySize: 'Medium', createdBy: creator });
  assert.equal(company.name, 'Example');
  assert.equal(company.status, 'Prospect');
  assert.equal(company.intentScore, 0);
  assert.equal(company.intentClassification, 'Low Intent');
  assert.equal(company.assignedTo, null);
  assert.equal(company.isArchived, false);
  assert.equal(company.archivedAt, null);
  assert.equal(Company.schema.options.timestamps, true);
  assert.equal(Company.schema.path('createdBy').options.immutable, true);
});

test('Company name is required, trimmed, and limited to 150 characters', async () => {
  await invalidCompany({ name: '' });
  await invalidCompany({ name: 'x'.repeat(151) });
});

test('Company size, status, and website use approved validation', async () => {
  await invalidCompany({ companySize: 'Huge' });
  await invalidCompany({ status: 'Active' });
  await invalidCompany({ website: 'not a URL' });
  const valid = new Company({ name: 'Valid', companySize: 'Large', createdBy: creator, website: 'https://valid.example' });
  await valid.validate();
});

test('Employee count, revenue, and intent score enforce numeric bounds', async () => {
  await invalidCompany({ employeeCount: -1 });
  await invalidCompany({ employeeCount: 1.5 });
  await invalidCompany({ annualRevenue: -0.01 });
  await invalidCompany({ intentScore: 101 });
  await invalidCompany({ intentScore: -1 });
});

test('intent classification derives from the score thresholds', async () => {
  for (const [score, classification] of [[0, 'Low Intent'], [39, 'Low Intent'], [40, 'Medium Intent'], [69, 'Medium Intent'], [70, 'High Intent'], [100, 'High Intent']]) {
    const company = new Company({ name: `Score ${score}`, companySize: 'Small', createdBy: creator, intentScore: score, intentClassification: 'Low Intent' });
    await company.validate();
    assert.equal(company.intentClassification, classification);
  }
});