import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const TODAY = '2026-01-02'; // a Friday, in the week 29 December to 4 January
let api, asUser, asOther, java, sql;

const get = async (path, today = TODAY) => (await asUser('GET', `/habits/${path}?today=${today}`)).body;
const save = (habit, date, minutes, completed = true) =>
  asUser('PUT', `/habits/${habit}/records/${date}`, { completed, minutes, today: TODAY });

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
  const create = async (name, today) =>
    (await asUser('POST', '/habits', { name, category: 'Java', dailyTarget: 60, today })).body.habit.id;
  java = await create('Java', '2025-12-29');
  sql = await create('SQL', '2025-12-31');
});
after(() => api?.stop());

test('a user without entries has zero progress', async () => {
  assert.deepEqual(await get('stats'), {
    streaks: { current: 0, longest: 0, activeDays: 0 },
    consistency: { activeDays: 0, trackedDays: 5, rate: 0 },
  });
});

test('the daily goal shows time spent, remaining and percentage', async () => {
  assert.equal((await get(`day/${TODAY}`)).summary.goal, null);
  assert.equal((await asUser('PUT', '/habits/goal', { minutes: 240, today: TODAY })).body.goal.minutes, 240);
  await save(java, TODAY, 100);
  await save(sql, TODAY, 50, false);

  const { summary } = await get(`day/${TODAY}`);
  assert.deepEqual(
    [summary.goal, summary.minutes, summary.goalRemaining, summary.goalRate, summary.goalMet],
    [240, 150, 90, 62.5, false]
  );
  for (const minutes of [0, 1441, 2.5, 'x']) {
    assert.equal((await asUser('PUT', '/habits/goal', { minutes, today: TODAY })).status, 400);
  }
});

test('changing the goal does not change earlier days', async () => {
  await asUser('PUT', '/habits/goal', { minutes: 60, today: '2026-01-03' });
  assert.equal((await get(`day/${TODAY}`, '2026-01-03')).summary.goal, 240);
  assert.equal((await get('day/2026-01-03', '2026-01-03')).summary.goal, 60);
  await asUser('PUT', '/habits/goal', { minutes: '', today: '2026-01-04' });
  assert.equal((await get('day/2026-01-04', '2026-01-04')).summary.goal, null);
});

test('the week adds up time, completed and missed habits across the new year', async () => {
  await save(java, '2025-12-30', 60);
  await save(java, '2025-12-31', 30);
  await save(sql, '2025-12-31', 45);
  await save(java, '2026-01-01', 20);

  const week = await get(`week/${TODAY}`);
  assert.deepEqual([week.start, week.end, week.days.length], ['2025-12-29', '2026-01-04', 7]);
  assert.deepEqual(week.days.map((day) => day.minutes), [0, 60, 75, 20, 150, 0, 0]);
  assert.deepEqual(week.days.map((day) => day.completed), [0, 1, 2, 1, 1, 0, 0]);
  // SQL started on Wednesday; today and the days after it cannot be missed yet
  assert.deepEqual(week.days.map((day) => day.missed), [1, 0, 0, 1, 0, 0, 0]);
  assert.deepEqual(week.days.map((day) => day.completionRate), [0, 100, 100, 50, 50, 0, 0]);
  assert.deepEqual(week.totals, { minutes: 305, completed: 5, missed: 2, goalDays: 1, goalDaysMet: 0 });
  assert.deepEqual(week.consistency, { activeDays: 4, trackedDays: 5, rate: 80 });

  const previous = await get('week/2025-12-28');
  assert.deepEqual([previous.end, previous.totals.minutes, previous.consistency.trackedDays], ['2025-12-28', 0, 0]);
});

test('streaks use calendar dates across the new year', async () => {
  assert.deepEqual((await get('stats')).streaks, { current: 4, longest: 4, activeDays: 4 });
  assert.equal((await get('stats', '2026-01-03')).streaks.current, 4);
  assert.deepEqual((await get('stats', '2026-01-04')).streaks, { current: 0, longest: 4, activeDays: 4 });
  // Time without completing a habit does not make a day active
  await save(java, '2025-12-29', 10, false);
  assert.equal((await get('stats')).streaks.current, 4);
});

test('the month lists every day', async () => {
  const december = await get('month/2025-12');
  assert.equal(december.days.length, 31);
  const lastDay = december.days.at(-1);
  assert.deepEqual([lastDay.date, lastDay.completionRate, lastDay.minutes], ['2025-12-31', 100, 75]);
  const january = await get('month/2026-01');
  assert.deepEqual([january.days[1].isFuture, january.days[2].isFuture], [false, true]);
  for (const path of ['month/2026-13', 'month/x', 'week/2026-02-30', 'day/today']) {
    assert.equal((await asUser('GET', `/habits/${path}`)).status, 400);
  }
});

test('the dashboard includes habits, and other users see none of it', async () => {
  const { habits } = (await asUser('GET', `/dashboard?today=${TODAY}`)).body;
  assert.deepEqual([habits.activeHabits, habits.weekMinutes, habits.streaks.current], [2, 315, 4]);
  const { completed, remaining, minutes, goalRate } = habits.today;
  assert.deepEqual([completed, remaining, minutes, goalRate], [1, 1, 150, 62.5]);
  assert.equal(habits.recentActivity.length, 5);
  assert.deepEqual(habits.recentActivity.slice(0, 3).map((item) => [item.name, item.date]),
    [['SQL', TODAY], ['Java', TODAY], ['Java', '2026-01-01']]);

  const theirs = (await asOther('GET', `/dashboard?today=${TODAY}`)).body.habits;
  assert.deepEqual([theirs.activeHabits, theirs.weekMinutes, theirs.streaks.activeDays, theirs.recentActivity], [0, 0, 0, []]);
  assert.equal((await asOther('GET', `/habits/week/${TODAY}?today=${TODAY}`)).body.totals.minutes, 0);
});
