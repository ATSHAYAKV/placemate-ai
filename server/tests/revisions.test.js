import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const TODAY = '2026-06-15';
const joins = {
  topic: 'SQL joins', subject: 'SQL', description: 'Inner and outer', priority: 'High', revisionDate: '2026-06-20',
};
let api, asUser, asOther, id;
const list = async (query = '') => (await asUser('GET', `/revisions?today=${TODAY}${query}`)).body;
const topics = async (query) => (await list(query)).items.map((item) => item.topic);

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

test('create and read a revision topic', async () => {
  const created = await asUser('POST', '/revisions', joins);
  assert.equal(created.status, 201);
  id = created.body.revision.id;
  const { revision } = (await asUser('GET', `/revisions/${id}`)).body;
  for (const [name, value] of Object.entries(joins)) assert.equal(revision[name], value, name);
  assert.equal(revision.status, 'Not Started');
  assert.equal(revision.completedOn, null);
  assert.equal(revision.user, undefined);
});

test('invalid topics are rejected', async () => {
  const empty = await asUser('POST', '/revisions', {});
  assert.equal(empty.status, 400);
  assert.deepEqual(Object.keys(empty.body.error.fields).sort(), ['revisionDate', 'topic']);
  const wrong = await asUser('POST', '/revisions', {
    topic: 'x', revisionDate: '2026-02-30', priority: 'Urgent', status: 'Done', completedOn: 'today',
  });
  assert.deepEqual(Object.keys(wrong.body.error.fields).sort(), ['completedOn', 'priority', 'revisionDate', 'status']);
});

test('upcoming, overdue and revised views, filters and sorting', async () => {
  const add = (body) => asUser('POST', '/revisions', body);
  await add({ topic: 'Deadlocks', subject: 'OS', priority: 'Low', revisionDate: '2026-06-14', status: 'Learning' });
  await add({ topic: 'Paging', subject: 'os', revisionDate: TODAY });
  await add({ topic: 'Indexes', subject: 'SQL', revisionDate: '2026-06-01', status: 'Revised', completedOn: '2026-06-02' });

  // Pending topics by date, then the finished ones.
  assert.deepEqual(await topics(), ['Deadlocks', 'Paging', 'SQL joins', 'Indexes']);
  assert.deepEqual(await topics('&sort=latest'), ['SQL joins', 'Paging', 'Deadlocks', 'Indexes']);
  assert.deepEqual(await topics('&view=upcoming'), ['Paging', 'SQL joins']);
  assert.deepEqual(await topics('&view=overdue'), ['Deadlocks']);
  assert.deepEqual(await topics('&view=revised'), ['Indexes']);
  assert.deepEqual(await topics('&subject=OS'), ['Deadlocks', 'Paging']);
  assert.deepEqual(await topics('&priority=High'), ['SQL joins']);
  assert.deepEqual(await topics('&status=Learning'), ['Deadlocks']);
  assert.deepEqual(await topics('&status=Learning&view=upcoming'), []);
  assert.deepEqual((await list('&view=overdue')).viewCounts, { all: 4, upcoming: 2, overdue: 1, revised: 1 });
  assert.deepEqual((await list('&subject=SQL')).viewCounts, { all: 2, upcoming: 1, overdue: 0, revised: 1 });

  const subjects = (await asUser('GET', '/revisions/subjects')).body.items;
  assert.deepEqual(subjects.map((subject) => subject.toLowerCase()), ['os', 'sql']);
});

test('reschedule moves a pending topic', async () => {
  const { status, body } = await asUser('PATCH', `/revisions/${id}/date`, { revisionDate: '2026-06-10' });
  assert.equal(status, 200);
  assert.equal(body.revision.revisionDate, '2026-06-10');
  assert.deepEqual(await topics('&view=overdue'), ['SQL joins', 'Deadlocks']);
  assert.equal((await asUser('PATCH', `/revisions/${id}/date`, { revisionDate: '' })).status, 400);
});

test('marking as revised records the date and removes it from overdue', async () => {
  const { body } = await asUser('PATCH', `/revisions/${id}/status`, { status: 'Revised', today: TODAY });
  assert.equal(body.revision.completedOn, TODAY);
  assert.deepEqual(await topics('&view=overdue'), ['Deadlocks']);
  assert.deepEqual(await topics('&view=revised'), ['SQL joins', 'Indexes']);
  assert.equal((await asUser('PATCH', `/revisions/${id}/date`, { revisionDate: '2026-07-01' })).status, 400);
});

test('editing can change the completion date, and reopening clears it', async () => {
  const edit = async (extra) => (await asUser('PUT', `/revisions/${id}`, { ...joins, ...extra })).body.revision;
  assert.equal((await edit({ status: 'Revised', completedOn: '2026-06-12' })).completedOn, '2026-06-12');
  assert.equal((await edit({ status: 'Revised', topic: 'Joins' })).completedOn, '2026-06-12');
  assert.equal((await edit({ status: 'Learning', completedOn: '2026-06-12' })).completedOn, null);
});

test('other users cannot see or change it', async () => {
  assert.equal((await asOther('GET', '/revisions')).body.total, 0);
  const attempts = await Promise.all([
    asOther('GET', `/revisions/${id}`),
    asOther('PUT', `/revisions/${id}`, joins),
    asOther('PATCH', `/revisions/${id}/status`, { status: 'Revised' }),
    asOther('PATCH', `/revisions/${id}/date`, { revisionDate: '2026-07-01' }),
    asOther('DELETE', `/revisions/${id}`),
  ]);
  assert.deepEqual(attempts.map((result) => result.status), [404, 404, 404, 404, 404]);
  assert.equal((await asUser('GET', `/revisions/${id}`)).body.revision.status, 'Learning');
});

test('revisions need a login, and bad ids return 404', async () => {
  assert.equal((await api.request('GET', '/revisions')).status, 401);
  assert.equal((await api.request('POST', '/revisions', { body: joins })).status, 401);
  assert.equal((await asUser('GET', '/revisions/not-an-id')).status, 404);
});

test('delete removes the topic', async () => {
  assert.equal((await asUser('DELETE', `/revisions/${id}`)).status, 204);
  assert.equal((await asUser('GET', `/revisions/${id}`)).status, 404);
});
