import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const DATE = '2026-06-20';
let api, asUser, asOther;
before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

const addMany = (body, as = asUser) => as('POST', '/revisions/bulk', { subject: 'OS', revisionDate: DATE, ...body });
const addOne = (body) => asUser('POST', '/revisions', { topic: 'Paging', subject: 'OS', revisionDate: DATE, ...body });
const count = async () => (await asUser('GET', '/revisions')).body.total;

test('several topics are added as ordinary revision topics', async () => {
  const { status, body } = await addMany({ topics: ['Deadlocks', ' Paging ', 'paging'] });
  assert.equal(status, 201);
  assert.deepEqual(body.items.map((item) => [item.topic, item.subject, item.revisionDate, item.status, item.priority, item.completedOn]),
    [['Deadlocks', 'OS', DATE, 'Not Started', 'Medium', null], ['Paging', 'OS', DATE, 'Not Started', 'Medium', null]]);
  assert.ok(body.items.every((item) => item.id && item.user === undefined));
  assert.equal((await asUser('PATCH', `/revisions/${body.items[0].id}/status`, { status: 'Revised' })).status, 200);
  assert.deepEqual((await asUser('GET', '/revisions/topics')).body.items, ['Deadlocks', 'Paging']);
});

test('topics that are already in the planner are skipped, under any subject', async () => {
  const { body } = await addMany({ subject: 'Operating Systems', topics: ['DEADLOCKS', 'Paging', 'Virtual memory'] });
  assert.deepEqual(body.items.map((item) => item.topic), ['Virtual memory']);
  assert.deepEqual(body.skipped, ['DEADLOCKS', 'Paging']);
  assert.deepEqual((await addMany({ topics: ['Paging'] })).body, { items: [], skipped: ['Paging'] });
  assert.equal(await count(), 3);
});

test('nothing is added if anything is invalid', async () => {
  const cases = [
    [{ topics: [] }, 'topics'], [{ topics: 'Heaps' }, 'topics'], [{ topics: ['Heaps', 5] }, 'topics'],
    [{ topics: ['Heaps', 'x'.repeat(161)] }, 'topics'], [{ topics: Array.from({ length: 11 }, (_, i) => `T${i}`) }, 'topics'],
    [{ topics: ['Heaps'], revisionDate: '2026-02-30' }, 'revisionDate'], [{ topics: ['Heaps'], subject: '' }, 'subject'],
  ];
  for (const [body, field] of cases) {
    const response = await addMany(body);
    assert.equal(response.status, 400);
    assert.deepEqual(Object.keys(response.body.error.fields), [field]);
  }
  assert.equal(await count(), 3);
});

test('the normal form refuses a topic that is still waiting', async () => {
  const { status, body } = await addOne({ topic: 'PAGING', subject: 'os' });
  assert.equal(status, 409);
  assert.ok(body.error.fields.topic);
  assert.equal(await count(), 3);

  assert.equal((await addOne({ topic: 'Deadlocks' })).status, 201); // revised earlier, so it can be planned again
  assert.equal((await addOne({ subject: 'Exam' })).status, 201); // another subject
  assert.equal((await addOne({ subject: '' })).status, 201);
  assert.equal((await addOne({ subject: '' })).status, 409);
});

test('topics are private to their owner', async () => {
  assert.deepEqual((await asOther('GET', '/revisions/topics')).body.items, []);
  assert.deepEqual((await addMany({ topics: ['Paging'] }, asOther)).body.skipped, []);
  assert.equal((await asOther('GET', '/revisions')).body.total, 1);
  assert.equal((await api.request('GET', '/revisions/topics')).status, 401);
  assert.equal((await api.request('POST', '/revisions/bulk')).status, 401);
});
