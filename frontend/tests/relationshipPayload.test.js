import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRelationshipPayload } from '../src/utils/relationshipPayload.js';

test('Contact payload omits the unsupported contact property and preserves valid fields', () => {
  const payload = buildRelationshipPayload({
    firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.test',
    company: { _id: 'company-id' }, assignedTo: '', contact: '', createdBy: 'forged',
  }, { lead: false });

  assert.deepEqual(payload, {
    firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.test',
    company: 'company-id', assignedTo: '',
  });
  assert.equal(Object.hasOwn(payload, 'contact'), false);
});

test('Lead payload retains and normalizes its optional contact reference', () => {
  const payload = buildRelationshipPayload({ name: 'Opportunity', assignedTo: { _id: 'rep-id' }, contact: { _id: 'contact-id' } }, { lead: true });
  assert.equal(payload.contact, 'contact-id');
  assert.equal(payload.assignedTo, 'rep-id');
});

test('Lead payload construction rejects missing assignment before sending a request', () => {
  assert.throws(
    () => buildRelationshipPayload({ name: 'Opportunity', company: 'company-id' }, { lead: true }),
    /Select an active Sales Representative/,
  );
});
