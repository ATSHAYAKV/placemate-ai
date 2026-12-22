import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const video = {
  title: 'React in one hour', url: 'https://www.youtube.com/watch?v=abc', type: 'YouTube video', topic: 'React',
  description: 'Good introduction', difficulty: 'Beginner', status: 'Not Started',
};
let api, asUser, asOther, id;
const list = async (query = '') => (await asUser('GET', `/resources${query}`)).body;
const titles = async (query) => (await list(query)).items.map((item) => item.title);

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

test('create and read a resource', async () => {
  const created = await asUser('POST', '/resources', video);
  assert.equal(created.status, 201);
  id = created.body.resource.id;
  const { resource } = (await asUser('GET', `/resources/${id}`)).body;
  for (const [name, value] of Object.entries(video)) assert.equal(resource[name], value, name);
  assert.ok(resource.createdAt);
  assert.equal(resource.completedOn, null);
  assert.equal(resource.user, undefined);
});

test('a link and title are required, and only web links are allowed', async () => {
  const empty = await asUser('POST', '/resources', {});
  assert.equal(empty.status, 400);
  assert.deepEqual(Object.keys(empty.body.error.fields).sort(), ['title', 'url']);
  for (const url of ['javascript:alert(1)', 'file:///C:/notes.pdf', 'youtube', { $ne: null }]) {
    const { status, body } = await asUser('POST', '/resources', { ...video, url });
    assert.equal(status, 400);
    assert.ok(body.error.fields.url);
  }
  const choices = await asUser('POST', '/resources', { ...video, type: 'PDF', difficulty: 'Hard', status: 'Done' });
  assert.deepEqual(Object.keys(choices.body.error.fields).sort(), ['difficulty', 'status', 'type']);
});

test('completing records the date once, and reopening clears it', async () => {
  const setStatus = async (status, today) =>
    (await asUser('PATCH', `/resources/${id}/status`, { status, today })).body.resource;
  assert.equal((await setStatus('Completed', '2026-06-10')).completedOn, '2026-06-10');
  assert.equal((await setStatus('Completed', '2026-06-12')).completedOn, '2026-06-10');
  const edited = await asUser('PUT', `/resources/${id}`, { ...video, status: 'Completed', today: '2026-06-15' });
  assert.equal(edited.body.resource.completedOn, '2026-06-10');
  assert.equal((await setStatus('In Progress')).completedOn, null);
  assert.equal((await asUser('PATCH', `/resources/${id}/status`, { status: 'Done' })).status, 400);
});

test('update changes the resource but not its owner', async () => {
  const { status, body } = await asUser('PUT', `/resources/${id}`, { ...video, title: 'React basics', user: 'someone' });
  assert.equal(status, 200);
  assert.equal(body.resource.title, 'React basics');
  assert.equal((await asUser('PUT', `/resources/${id}`, { ...video, url: '' })).status, 400);
});

test('search, filters, sorting and pages', async () => {
  await asUser('POST', '/resources', {
    title: 'SQL joins', url: 'https://blog.example/joins', type: 'Blog article', topic: 'SQL', status: 'Completed',
  });
  await asUser('POST', '/resources', {
    title: 'Hooks reference', url: 'https://react.dev', type: 'Documentation', topic: 'react', status: 'In Progress',
  });

  assert.deepEqual(await titles(), ['Hooks reference', 'SQL joins', 'React basics']);
  assert.deepEqual(await titles('?search=joins'), ['SQL joins']);
  assert.deepEqual(await titles('?search=REACT'), ['Hooks reference', 'React basics']);
  assert.deepEqual(await titles('?topic=React'), ['Hooks reference', 'React basics']);
  assert.deepEqual(await titles('?topic=Rea'), []);
  assert.deepEqual(await titles('?type=Blog%20article'), ['SQL joins']);
  assert.deepEqual(await titles('?status=In%20Progress&topic=React'), ['Hooks reference']);
  assert.deepEqual(await titles('?sort=unfinished'), ['React basics', 'Hooks reference', 'SQL joins']);
  assert.deepEqual(await titles('?sort=completed'), ['SQL joins', 'Hooks reference', 'React basics']);
  assert.equal((await list('?type=PDF&sort=constructor')).total, 3);

  const topics = (await asUser('GET', '/resources/topics')).body.items;
  assert.deepEqual(topics.map((topic) => topic.toLowerCase()), ['react', 'sql']);

  // Page 9 does not exist, so the last real page is returned.
  const last = await list('?limit=2&page=9');
  assert.deepEqual([last.page, last.pages, last.items.length], [2, 2, 1]);
});

test('other users cannot see or change it', async () => {
  assert.equal((await asOther('GET', '/resources')).body.total, 0);
  assert.deepEqual((await asOther('GET', '/resources/topics')).body.items, []);
  const attempts = await Promise.all([
    asOther('GET', `/resources/${id}`),
    asOther('PUT', `/resources/${id}`, video),
    asOther('PATCH', `/resources/${id}/status`, { status: 'Completed' }),
    asOther('DELETE', `/resources/${id}`),
  ]);
  assert.deepEqual(attempts.map((result) => result.status), [404, 404, 404, 404]);
  assert.equal((await asUser('GET', `/resources/${id}`)).body.resource.title, 'React basics');
});

test('resources need a login, and bad ids return 404', async () => {
  assert.equal((await api.request('GET', '/resources')).status, 401);
  assert.equal((await api.request('POST', '/resources', { body: video })).status, 401);
  assert.equal((await asUser('GET', '/resources/not-an-id')).status, 404);
});

test('delete removes the resource', async () => {
  assert.equal((await asUser('DELETE', `/resources/${id}`)).status, 204);
  assert.equal((await asUser('GET', `/resources/${id}`)).status, 404);
});
