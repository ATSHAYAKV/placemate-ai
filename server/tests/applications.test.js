import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const base = { company: 'Acme', role: 'Backend Engineer', appliedOn: '2026-12-01' };
let api, asUser, asOther, opportunityId, id;

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
  const { body } = await asUser('POST', '/opportunities', { company: 'Acme', title: 'Backend Engineer' });
  opportunityId = body.opportunity.id;
});
after(() => api?.stop());

test('create an application from an opportunity', async () => {
  const { status, body } = await asUser('POST', '/applications', {
    ...base, opportunityId, interviewDate: '2026-12-30', notes: 'Referred by a senior',
  });
  assert.equal(status, 201);
  id = body.application.id;
  assert.equal(body.application.status, 'Applied');
  assert.equal(body.application.opportunity.id, opportunityId);
  assert.equal(body.application.history.length, 1);
  assert.equal((await asUser('GET', `/opportunities/${opportunityId}`)).body.opportunity.applicationId, id);
  assert.equal((await asUser('GET', '/opportunities/options')).body.items[0].applicationId, id);
});

test('a second application to the same opportunity is refused', async () => {
  const { status, body } = await asUser('POST', '/applications', { ...base, opportunityId });
  assert.equal(status, 409);
  assert.ok(body.error.fields.opportunityId);
});

test('duplicates are refused even when sent at the same moment', async () => {
  const saved = await asUser('POST', '/opportunities', { company: 'Race', title: 'Tester' });
  const body = { ...base, opportunityId: saved.body.opportunity.id };
  const results = await Promise.all([1, 2, 3].map(() => asUser('POST', '/applications', body)));
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409, 409]);
});

test('editing cannot create a duplicate either', async () => {
  const manual = await asUser('POST', '/applications', { ...base, company: 'Manual One' });
  assert.equal(manual.status, 201);
  assert.equal((await asUser('POST', '/applications', { ...base, company: 'Manual Two' })).status, 201);
  const { status } = await asUser('PUT', `/applications/${manual.body.application.id}`, { ...base, opportunityId });
  assert.equal(status, 409);
});

test('invalid applications are rejected', async () => {
  const { status, body } = await asUser('POST', '/applications', {
    status: 'Hired', interviewDate: 'soon', opportunityId: { $ne: null },
  });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields).sort(),
    ['appliedOn', 'company', 'interviewDate', 'opportunityId', 'role', 'status']);
});

test('status changes are recorded once each', async () => {
  await asUser('PATCH', `/applications/${id}/status`, { status: 'Interview' });
  const { body } = await asUser('PATCH', `/applications/${id}/status`, { status: 'Interview' });
  assert.equal(body.application.status, 'Interview');
  assert.deepEqual(body.application.history.map((entry) => entry.status), ['Applied', 'Interview']);
  assert.equal((await asUser('PATCH', `/applications/${id}/status`, { status: 'Hired' })).status, 400);
});

test('a full edit updates the details and history', async () => {
  const { status, body } = await asUser('PUT', `/applications/${id}`, {
    ...base, opportunityId, status: 'Selected', notes: 'Offer received',
  });
  assert.equal(status, 200);
  assert.equal(body.application.notes, 'Offer received');
  assert.equal(body.application.interviewDate, null);
  assert.deepEqual(body.application.history.map((entry) => entry.status), ['Applied', 'Interview', 'Selected']);
});

test('list filters by status and search, with counts', async () => {
  const selected = (await asUser('GET', '/applications?status=Selected')).body;
  assert.equal(selected.total, 1);
  assert.deepEqual([selected.statusCounts.Selected, selected.statusCounts.Applied], [1, 3]);
  assert.equal((await asUser('GET', '/applications?search=manual')).body.total, 2);
});

test('other users cannot see, change or link to it', async () => {
  assert.equal((await asOther('GET', '/applications')).body.total, 0);
  const attempts = await Promise.all([
    asOther('GET', `/applications/${id}`),
    asOther('PUT', `/applications/${id}`, base),
    asOther('PATCH', `/applications/${id}/status`, { status: 'Rejected' }),
    asOther('DELETE', `/applications/${id}`),
  ]);
  assert.deepEqual(attempts.map((result) => result.status), [404, 404, 404, 404]);
  assert.equal((await asOther('POST', '/applications', { ...base, opportunityId })).status, 400);
  assert.equal((await api.request('GET', '/applications')).status, 401);
});

test('deleting an opportunity keeps its application', async () => {
  await asUser('DELETE', `/opportunities/${opportunityId}`);
  const { application } = (await asUser('GET', `/applications/${id}`)).body;
  assert.equal(application.company, 'Acme');
  assert.equal(application.opportunity, null);
});

test('delete removes the application', async () => {
  assert.equal((await asUser('DELETE', `/applications/${id}`)).status, 204);
  assert.equal((await asUser('GET', `/applications/${id}`)).status, 404);
});
