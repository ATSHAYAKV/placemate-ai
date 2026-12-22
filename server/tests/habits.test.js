import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { startTestServer } from './helpers.js';

const TODAY = '2026-06-17'; // a Wednesday
const dsa = { name: 'Solve DSA', category: 'DSA & Problem Solving', description: 'Two problems', dailyTarget: 60 };
let api, asUser, asOther, id;

const createHabit = async (body, today = TODAY) => (await asUser('POST', '/habits', { ...dsa, ...body, today })).body.habit;
const save = (habitId, date, body, today = TODAY) =>
  asUser('PUT', `/habits/${habitId}/records/${date}`, { completed: false, today, ...body });
const getDay = async (date, today = TODAY) => (await asUser('GET', `/habits/day/${date}?today=${today}`)).body;

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

test('create, read, edit and list habits', async () => {
  const created = await asUser('POST', '/habits', { ...dsa, today: '2026-06-10' });
  assert.equal(created.status, 201);
  id = created.body.habit.id;
  const { habit } = (await asUser('GET', `/habits/${id}`)).body;
  for (const [name, value] of Object.entries(dsa)) assert.equal(habit[name], value, name);
  assert.equal(habit.status, 'Active');
  assert.equal(habit.startedOn, '2026-06-10');
  assert.equal(habit.user, undefined);

  // Any category is allowed, not only the suggested ones
  const edited = await asUser('PUT', `/habits/${id}`, { ...dsa, category: 'Night study', today: TODAY });
  assert.equal(edited.body.habit.category, 'Night study');
  assert.equal(edited.body.habit.startedOn, '2026-06-10');
  assert.equal((await asUser('GET', '/habits')).body.items.length, 1);
});

test('invalid habits are rejected', async () => {
  const { status, body } = await asUser('POST', '/habits', { dailyTarget: '' });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields).sort(), ['category', 'dailyTarget', 'name']);
  for (const dailyTarget of [0, -5, 1.5, 1441, 'lots', [30]]) {
    assert.equal((await asUser('POST', '/habits', { ...dsa, dailyTarget })).status, 400);
  }
});

test('progress can be recorded, updated during the day, and removed', async () => {
  const first = await save(id, TODAY, { minutes: 20 });
  assert.equal(first.status, 200);
  assert.equal(first.body.record.completed, false);
  await save(id, TODAY, { minutes: 65, note: 'Arrays', completed: true });

  let day = await getDay(TODAY);
  assert.equal(day.habits.length, 1);
  assert.deepEqual([day.habits[0].record.minutes, day.habits[0].record.note], [65, 'Arrays']);
  assert.deepEqual([day.summary.completed, day.summary.total, day.summary.minutes], [1, 1, 65]);

  assert.equal((await asUser('DELETE', `/habits/${id}/records/${TODAY}`)).status, 204);
  assert.equal((await asUser('DELETE', `/habits/${id}/records/${TODAY}`)).status, 404);
  day = await getDay(TODAY);
  assert.equal(day.habits[0].record, null);
  assert.equal(day.summary.remaining, 1);
});

test('invalid progress and future dates are rejected', async () => {
  assert.equal((await save(id, TODAY, {})).status, 400);
  assert.equal((await save(id, TODAY, { minutes: 1441 })).status, 400);
  assert.equal((await save(id, TODAY, { minutes: 'x' })).status, 400);
  assert.equal((await save(id, '2026-02-30', { minutes: 5 })).status, 400);
  assert.equal((await save(id, '2026-06-18', { minutes: 5 })).status, 400);
  // Claiming that it is already the future does not help
  assert.equal((await save(id, '2999-01-01', { minutes: 5 }, '2999-01-01')).status, 400);
  assert.equal(await mongoose.connection.collection('habitrecords').countDocuments(), 0);
});

test('one record per habit and date, even with several requests at once', async () => {
  const results = await Promise.all([10, 20, 30, 40].map((minutes) => save(id, '2026-06-15', { minutes })));
  assert.deepEqual(results.map((result) => result.status), [200, 200, 200, 200]);
  const records = mongoose.connection.collection('habitrecords');
  assert.equal(await records.countDocuments({ date: '2026-06-15' }), 1);

  const { _id, ...copy } = await records.findOne({ date: '2026-06-15' });
  await assert.rejects(records.insertOne(copy), { code: 11000 });
});

test('editing a habit changes today but not earlier days', async () => {
  await save(id, '2026-06-16', { minutes: 60, completed: true });
  await save(id, TODAY, { minutes: 30 });
  await asUser('PUT', `/habits/${id}`, { ...dsa, name: 'Graphs', dailyTarget: 90, today: TODAY });

  const [earlier] = (await getDay('2026-06-16')).habits;
  assert.deepEqual([earlier.name, earlier.category, earlier.dailyTarget], ['Solve DSA', 'Night study', 60]);
  const [current] = (await getDay(TODAY)).habits;
  assert.deepEqual([current.name, current.dailyTarget, current.record.minutes], ['Graphs', 90, 30]);

  // Correcting the old entry keeps its old name and target
  await save(id, '2026-06-16', { minutes: 45, completed: true });
  assert.deepEqual((await getDay('2026-06-16')).habits.map((h) => [h.name, h.record.minutes]), [['Solve DSA', 45]]);
});

test('earlier dates can be filled in, even before the habit was created', async () => {
  let day = await getDay('2026-06-05');
  assert.deepEqual([day.habits.length, day.addedLater.length, day.summary.total], [0, 1, 0]);
  assert.equal((await save(id, '2026-06-05', { minutes: 15, completed: true })).status, 200);
  day = await getDay('2026-06-05');
  assert.deepEqual([day.habits.length, day.addedLater.length, day.summary.completionRate], [1, 0, 100]);
});

test('looking at a day creates nothing, and future days are empty', async () => {
  const records = mongoose.connection.collection('habitrecords');
  const count = await records.countDocuments();
  const day = await getDay('2026-06-20');
  await asUser('GET', `/habits/week/2026-06-20?today=${TODAY}`);
  assert.deepEqual([day.summary.isFuture, day.summary.total, day.addedLater.length], [true, 0, 0]);
  assert.equal(await records.countDocuments(), count);
});

test('archived days are never missed, and history survives archiving', async () => {
  const habit = await createHabit({ name: 'Aptitude' }, '2026-05-01');
  const setStatus = (status, today) => asUser('PATCH', `/habits/${habit.id}/status`, { status, today });
  const isListed = async (date) => (await getDay(date)).habits.some((item) => item.id === habit.id);

  await save(habit.id, '2026-05-03', { completed: true, minutes: 10 });
  assert.equal((await setStatus('Archived', '2026-05-04')).body.habit.status, 'Archived');
  assert.equal((await save(habit.id, '2026-05-05', { minutes: 5 })).status, 400);
  await setStatus('Active', '2026-05-08');

  assert.deepEqual(
    [await isListed('2026-05-02'), await isListed('2026-05-03'), await isListed('2026-05-04'), await isListed('2026-05-07'), await isListed('2026-05-08')],
    [true, true, false, false, true]
  );
  assert.equal((await setStatus('Paused', TODAY)).status, 400);
  await asUser('DELETE', `/habits/${habit.id}`);
});

test('deleting a habit keeps what was already done', async () => {
  const habit = await createHabit({ name: 'Short lived' }, '2026-04-01');
  await save(habit.id, '2026-04-02', { completed: true, minutes: 25 });
  assert.equal((await asUser('DELETE', `/habits/${habit.id}`)).status, 204);
  assert.equal((await asUser('GET', `/habits/${habit.id}`)).status, 404);

  const day = await getDay('2026-04-02');
  assert.deepEqual(day.habits.map((item) => [item.name, item.status]), [['Short lived', 'Deleted']]);
  assert.equal(day.summary.minutes, 25);
  assert.equal((await getDay('2026-04-03')).summary.total, 0);
  // Its entries can still be corrected, but no new ones can be added
  assert.equal((await save(habit.id, '2026-04-02', { completed: true, minutes: 30 })).status, 200);
  assert.equal((await save(habit.id, '2026-04-03', { minutes: 30 })).status, 404);
});

test('other users cannot see or change habits and records', async () => {
  assert.deepEqual((await asOther('GET', '/habits')).body.items, []);
  const attempts = await Promise.all([
    asOther('GET', `/habits/${id}`),
    asOther('PUT', `/habits/${id}`, dsa),
    asOther('PATCH', `/habits/${id}/status`, { status: 'Archived' }),
    asOther('DELETE', `/habits/${id}`),
    asOther('PUT', `/habits/${id}/records/2026-06-16`, { completed: true, minutes: 1, today: TODAY }),
    asOther('DELETE', `/habits/${id}/records/2026-06-16`),
  ]);
  assert.deepEqual(attempts.map((result) => result.status), [404, 404, 404, 404, 404, 404]);
  const theirs = (await asOther('GET', `/habits/day/2026-06-16?today=${TODAY}`)).body;
  assert.deepEqual([theirs.habits.length, theirs.summary.minutes], [0, 0]);
  assert.equal((await getDay('2026-06-16')).habits[0].record.minutes, 45);
});

test('habits need a login, and bad ids return 404', async () => {
  const paths = ['', '/stats', `/day/${TODAY}`, `/week/${TODAY}`, '/month/2026-06'];
  const results = await Promise.all(paths.map((path) => api.request('GET', `/habits${path}`)));
  assert.ok(results.every((result) => result.status === 401));
  assert.equal((await api.request('PUT', '/habits/goal', { body: { minutes: 5 } })).status, 401);
  assert.equal((await asUser('GET', '/habits/not-an-id')).status, 404);
});
