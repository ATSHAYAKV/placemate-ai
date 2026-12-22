import { Habit } from '../models/Habit.js';
import { HabitRecord } from '../models/HabitRecord.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateStreaks, getMonth, getWeek, listDays } from '../utils/calendar.js';
import { FormReader, isValidDate, readToday } from '../utils/validation.js';
import { isArchivedOn, toPublicHabit, toPublicRecord } from './habitService.js';

const RECENT_ACTIVITY_SIZE = 5;

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);
// One decimal place, for example 62.5.
const percentage = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

const requireDate = (date) => {
  if (!isValidDate(date)) throw new ApiError(400, 'Enter a valid date.');
  return date;
};

// A habit is expected from the day it was created, except while it is archived.
const isExpectedOn = (habit, date) => habit.startedOn <= date && !isArchivedOn(habit, date);

function getGoalOn(user, date) {
  const goals = user.studyGoals.filter((goal) => goal.from <= date).sort((a, b) => a.from.localeCompare(b.from));
  return goals.at(-1)?.minutes ?? null;
}

// The totals for one day. Habits that were expected and habits that have a record both
// count, so logging something extra can never push a day above 100%.
function summarizeDay(user, date, today, habits, records) {
  const habitIds = new Set(records.map((record) => String(record.habit)));
  if (date <= today) {
    for (const habit of habits) if (isExpectedOn(habit, date)) habitIds.add(String(habit._id));
  }

  const total = habitIds.size;
  const completed = records.filter((record) => record.completed).length;
  const minutes = sum(records.map((record) => record.minutes));
  const goal = date <= today ? getGoalOn(user, date) : null;

  return {
    date,
    isFuture: date > today,
    total,
    completed,
    remaining: total - completed,
    missed: date < today ? total - completed : 0, // today can still be completed
    completionRate: percentage(completed, total),
    minutes,
    goal,
    goalRate: goal ? percentage(minutes, goal) : null,
    goalRemaining: goal ? Math.max(0, goal - minutes) : null,
    goalMet: goal !== null && minutes >= goal,
  };
}

async function summarizeDays(user, start, end, today) {
  const [habits, records] = await Promise.all([
    Habit.find({ user: user._id }).lean(),
    HabitRecord.find({ user: user._id, date: { $gte: start, $lte: end } }).lean(),
  ]);
  const recordsByDate = Map.groupBy(records, (record) => record.date);
  return listDays(start, end).map((date) => summarizeDay(user, date, today, habits, recordsByDate.get(date) ?? []));
}

// Active days out of the days so far that had something to track.
function summarizeConsistency(days) {
  const trackedDays = days.filter((day) => !day.isFuture && day.total > 0);
  const activeDays = trackedDays.filter((day) => day.completed > 0).length;
  return { activeDays, trackedDays: trackedDays.length, rate: percentage(activeDays, trackedDays.length) };
}

// One day with every habit and its record.
export async function getDay(user, date, query) {
  requireDate(date);
  const today = readToday(query.today);
  const [habits, records] = await Promise.all([
    Habit.find({ user: user._id }).sort({ createdAt: 1, _id: 1 }).lean(),
    HabitRecord.find({ user: user._id, date }).sort({ createdAt: 1, _id: 1 }).lean(),
  ]);
  const recordByHabit = new Map(records.map((record) => [String(record.habit), record]));

  const items = [];
  const addedLater = []; // created after this date: can be filled in, but were not expected
  for (const habit of habits) {
    const id = String(habit._id);
    const record = recordByHabit.get(id);
    recordByHabit.delete(id);
    if (record) items.push(toDayItem(record, toPublicHabit(habit)));
    else if (isExpectedOn(habit, date)) items.push({ ...toPublicHabit(habit), record: null });
    else if (habit.startedOn > date && habit.status === 'Active') addedLater.push({ ...toPublicHabit(habit), record: null });
  }
  // What is left belongs to habits that were deleted.
  for (const record of recordByHabit.values()) {
    items.push(toDayItem(record, { id: String(record.habit), description: '', status: 'Deleted' }));
  }

  return {
    summary: summarizeDay(user, date, today, habits, records),
    habits: items,
    addedLater: date <= today ? addedLater : [],
  };
}

// Shows the habit as it was on that day.
function toDayItem(record, habit) {
  const { habitName: name, category, dailyTarget } = record;
  return { ...habit, name, category, dailyTarget, record: toPublicRecord(record) };
}

export async function getWeekProgress(user, date, query) {
  const today = readToday(query.today);
  const { start, end } = getWeek(requireDate(date));
  const days = await summarizeDays(user, start, end, today);
  const daysWithGoal = days.filter((day) => day.goal !== null);

  return {
    start,
    end,
    days,
    totals: {
      minutes: sum(days.map((day) => day.minutes)),
      completed: sum(days.map((day) => day.completed)),
      missed: sum(days.map((day) => day.missed)),
      goalDays: daysWithGoal.length,
      goalDaysMet: daysWithGoal.filter((day) => day.goalMet).length,
    },
    consistency: summarizeConsistency(days),
  };
}

export async function getMonthProgress(user, month, query) {
  if (!isValidDate(`${month}-01`)) throw new ApiError(400, 'Enter a valid month, such as 2026-12.');
  const { start, end } = getMonth(month);
  return { month, days: await summarizeDays(user, start, end, readToday(query.today)) };
}

async function getStreaks(userId, today) {
  const dates = await HabitRecord.distinct('date', { user: userId, completed: true, date: { $lte: today } });
  return calculateStreaks(dates, today);
}

export async function getStats(user, query) {
  const today = readToday(query.today);
  const { start, end } = getWeek(today);
  const [streaks, week] = await Promise.all([getStreaks(user._id, today), summarizeDays(user, start, end, today)]);
  return { streaks, consistency: summarizeConsistency(week) };
}

// The goal applies from today on. Send empty minutes to remove it.
export async function setStudyGoal(user, body) {
  const form = new FormReader(body);
  const minutes = form.wholeNumber('minutes', { label: 'Daily goal', min: 1, max: 1440 });
  form.throwIfInvalid();

  const today = readToday(body?.today);
  user.studyGoals = [...user.studyGoals.filter((goal) => goal.from < today), { from: today, minutes }];
  await user.save();
  return { minutes };
}

// The habit part of the dashboard.
export async function getHabitSummary(user, today) {
  const { start, end } = getWeek(today);
  const [streaks, week, activeHabits, recent] = await Promise.all([
    getStreaks(user._id, today),
    summarizeDays(user, start, end, today),
    Habit.countDocuments({ user: user._id, status: 'Active' }),
    HabitRecord.find({ user: user._id, date: { $lte: today } })
      .sort({ date: -1, updatedAt: -1 }).limit(RECENT_ACTIVITY_SIZE).lean(),
  ]);

  return {
    activeHabits,
    today: week.find((day) => day.date === today),
    weekMinutes: sum(week.map((day) => day.minutes)),
    streaks,
    recentActivity: recent.map(({ _id, habitName, date, minutes, completed }) => ({
      id: String(_id), name: habitName, date, minutes, completed,
    })),
  };
}
