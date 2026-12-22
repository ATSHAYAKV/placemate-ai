import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { startTestServer } from './helpers.js';

const details = { company: 'Zoho', role: 'Developer', appliedOn: '2026-06-01', status: 'Interview', interviewDate: '2026-06-20', notes: 'Round 1: Java' };
let api, asUser, asOther, id, otherId;

const get = async (applicationId = id) => (await asUser('GET', `/applications/${applicationId}`)).body.application;
const add = (items, applicationId = id) => asUser('POST', `/applications/${applicationId}/prep`, { items });
const texts = (application) => application.prepItems.map((item) => item.text);

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
  const create = async (body) => (await asUser('POST', '/applications', body)).body.application.id;
  id = await create(details);
  otherId = await create({ ...details, company: 'TCS' });
});
after(() => api?.stop());

test('items are added to one application only', async () => {
  assert.deepEqual((await get()).prepItems, []);
  const { status, body } = await add(['Research the company', '  Revise SQL ', 'revise sql']);
  assert.equal(status, 201);
  assert.deepEqual(texts(body.application), ['Research the company', 'Revise SQL']);
  assert.ok(body.application.prepItems.every((item) => item.done === false && item.id && !item._id));
  assert.deepEqual((await get(otherId)).prepItems, []);
});

test('repeated, empty, long and too many items are refused', async () => {
  for (const items of [['REVISE SQL'], [], ['   '], ['x'.repeat(121)], 'text', [1], undefined, Array.from({ length: 14 }, (_, i) => `Item ${i}`)]) {
    const { status, body } = await add(items);
    assert.equal(status, 400);
    assert.ok(body.error.fields.items);
  }
  assert.equal((await get()).prepItems.length, 2);
});

test('two quick clicks do not add the same items twice', async () => {
  await Promise.all(Array.from({ length: 5 }, () => add(['A', 'B'], otherId)));
  assert.deepEqual(texts(await get(otherId)), ['A', 'B']);
});

test('items can be ticked, unticked and removed', async () => {
  const [first, second] = (await get()).prepItems;
  const tick = async (done) => (await asUser('PATCH', `/applications/${id}/prep/${first.id}`, { done }));
  assert.deepEqual((await tick(true)).body.application.prepItems.map((item) => item.done), [true, false]);
  assert.deepEqual((await tick(false)).body.application.prepItems.map((item) => item.done), [false, false]);
  await tick(true);
  assert.equal((await tick('yes')).status, 400);

  const { body } = await asUser('DELETE', `/applications/${id}/prep/${second.id}`);
  assert.deepEqual(texts(body.application), ['Research the company']);
  assert.equal((await asUser('DELETE', `/applications/${id}/prep/${second.id}`)).status, 404);
  assert.equal((await asUser('PATCH', `/applications/${otherId}/prep/${first.id}`, { done: true })).status, 404); // wrong application
  assert.equal((await asUser('PATCH', `/applications/${id}/prep/abc`, { done: true })).status, 404);
});

test('the checklist and the rest of the application do not affect each other', async () => {
  const { notes, status, history, interviewDate, prepItems } = await get();
  assert.deepEqual([notes, status, interviewDate, history.length], [details.notes, 'Interview', details.interviewDate, 1]);

  await asUser('PUT', `/applications/${id}`, { ...details, notes: 'Changed', prepItems: [] });
  await asUser('PATCH', `/applications/${id}/status`, { status: 'Selected' });
  const later = await get();
  assert.deepEqual(later.prepItems, prepItems);
  assert.equal(later.notes, 'Changed');
  assert.equal(later.history.length, 2);
});

test('applications saved before checklists existed still work', async () => {
  const { insertedId } = await mongoose.connection.collection('applications').insertOne({
    user: new mongoose.Types.ObjectId((await asUser('GET', '/auth/me')).body.user.id),
    company: 'Old', role: 'Engineer', appliedOn: '2026-01-01', status: 'Applied', interviewDate: null, notes: 'Keep',
    opportunity: null, history: [{ status: 'Applied', changedAt: new Date() }], createdAt: new Date(), updatedAt: new Date(),
  });
  assert.deepEqual((await get(insertedId)).prepItems, []);
  assert.ok((await asUser('GET', '/applications')).body.items.every((item) => Array.isArray(item.prepItems)));
  const { body } = await add(['First'], insertedId);
  assert.deepEqual([texts(body.application), body.application.notes], [['First'], 'Keep']);
});

test('checklists are private to their owner', async () => {
  const [item] = (await get()).prepItems;
  for (const [method, path, body] of [['POST', '', { items: ['Hacked'] }], ['PATCH', `/${item.id}`, { done: false }], ['DELETE', `/${item.id}`]]) {
    assert.equal((await asOther(method, `/applications/${id}/prep${path}`, body)).status, 404);
    assert.equal((await api.request(method, `/applications/${id}/prep${path}`)).status, 401);
  }
  assert.deepEqual((await get()).prepItems, [item]);
});
