import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, calculateStreaks, getMonth, getWeek, listDays } from '../src/utils/calendar.js';

test('adding days crosses months, years and leap days', () => {
  assert.equal(addDays('2025-12-31', 1), '2026-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  // Clock changes in the US and Europe
  assert.equal(addDays('2026-03-08', 1), '2026-03-09');
  assert.equal(addDays('2026-10-25', 1), '2026-10-26');
});

test('weeks start on Monday and months have the right length', () => {
  assert.deepEqual(getWeek('2026-01-01'), { start: '2025-12-29', end: '2026-01-04' }); // a Thursday
  assert.deepEqual(getWeek('2026-01-04'), { start: '2025-12-29', end: '2026-01-04' }); // Sunday
  assert.deepEqual(getWeek('2026-01-05'), { start: '2026-01-05', end: '2026-01-11' }); // Monday
  assert.deepEqual(getMonth('2024-02'), { start: '2024-02-01', end: '2024-02-29' });
  assert.deepEqual(getMonth('2026-12'), { start: '2026-12-01', end: '2026-12-31' });
});

test('streaks', () => {
  const streaks = (dates, today) => Object.values(calculateStreaks(dates, today)); // [current, longest, active days]

  assert.deepEqual(streaks([], '2026-01-02'), [0, 0, 0]);
  assert.deepEqual(streaks(['2026-01-02'], '2026-01-02'), [1, 1, 1]);
  // Across a year, in any order
  assert.deepEqual(streaks(['2026-01-02', '2025-12-30', '2026-01-01', '2025-12-31'], '2026-01-02'), [4, 4, 4]);
  // Across a normal and a leap February
  assert.deepEqual(streaks(['2026-02-27', '2026-02-28', '2026-03-01'], '2026-03-01'), [3, 3, 3]);
  assert.deepEqual(streaks(['2024-02-28', '2024-03-01'], '2024-03-01'), [1, 1, 2]);
  // Today is unfinished: yesterday's streak still stands. A full missed day ends it.
  assert.deepEqual(streaks(['2026-01-01', '2026-01-02'], '2026-01-03'), [2, 2, 2]);
  assert.deepEqual(streaks(['2026-01-01', '2026-01-02'], '2026-01-04'), [0, 2, 2]);
  // The longest streak stays after a gap, and future dates are ignored
  assert.deepEqual(streaks(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-06', '2026-01-07'], '2026-01-06'), [1, 3, 4]);
  // A whole year
  assert.deepEqual(streaks(listDays('2025-01-01', '2025-12-31'), '2025-12-31'), [365, 365, 365]);
});
