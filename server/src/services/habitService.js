import { Habit, HABIT_STATUSES } from '../models/Habit.js';
import { HabitRecord } from '../models/HabitRecord.js';
import { ApiError } from '../utils/ApiError.js';
import { getLatestPossibleDate } from '../utils/calendar.js';
import { FormReader, isValidDate, readToday } from '../utils/validation.js';

const MINUTES_IN_A_DAY = 1440;

const notFound = () => new ApiError(404, 'We could not find that habit.');

function readHabit(body) {
  const form = new FormReader(body);
  const values = {
    name: form.text('name', { label: 'Name', required: true, max: 100 }),
    category: form.text('category', { label: 'Category', required: true, max: 60 }),
    description: form.text('description', { label: 'Description', max: 300 }),
    dailyTarget: form.wholeNumber('dailyTarget', { label: 'Daily target', min: 1, max: MINUTES_IN_A_DAY, required: true }),
  };
  form.throwIfInvalid();
  return values;
}

export function toPublicHabit({ _id, name, category, description, dailyTarget, status, startedOn, createdAt }) {
  return { id: String(_id), name, category, description, dailyTarget, status, startedOn, createdAt };
}

export function toPublicRecord({ completed, minutes, note, updatedAt }) {
  return { completed, minutes, note, updatedAt };
}

export const isArchivedOn = (habit, date) =>
  habit.archivedPeriods.some(({ from, to }) => from <= date && (to === null || date < to));

// --- Habits ---

async function findOwn(userId, id) {
  const habit = await Habit.findOne({ _id: id, user: userId });
  if (!habit) throw notFound();
  return habit;
}

export async function listHabits(userId) {
  const habits = await Habit.find({ user: userId }).sort({ createdAt: 1, _id: 1 }).lean();
  return habits.map(toPublicHabit);
}

export async function getHabit(userId, id) {
  return toPublicHabit(await findOwn(userId, id));
}

export async function createHabit(userId, body) {
  const habit = await Habit.create({ ...readHabit(body), user: userId, startedOn: readToday(body.today) });
  return toPublicHabit(habit);
}

export async function updateHabit(userId, id, body) {
  const habit = await findOwn(userId, id);
  habit.set(readHabit(body));
  await habit.save();

  // Today is still in progress, so it follows the edit. Earlier records stay as they were.
  await HabitRecord.updateOne(
    { user: userId, habit: id, date: readToday(body.today) },
    { $set: { habitName: habit.name, category: habit.category, dailyTarget: habit.dailyTarget } }
  );
  return toPublicHabit(habit);
}

export async function setHabitStatus(userId, id, body) {
  const habit = await findOwn(userId, id);
  if (!HABIT_STATUSES.includes(body?.status)) throw new ApiError(400, 'Choose a valid status.');

  if (habit.status !== body.status) {
    const today = readToday(body.today);
    habit.status = body.status;
    if (body.status === 'Archived') {
      habit.archivedPeriods.push({ from: today, to: null });
    } else {
      habit.archivedPeriods.at(-1).to = today;
    }
    await habit.save();
  }
  return toPublicHabit(habit);
}

// The records are kept on purpose: study time and streaks from the past still happened.
export async function deleteHabit(userId, id) {
  const result = await Habit.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
}

// --- Daily records ---

// Creates the record for this habit and date, or updates it if there already is one.
export async function saveRecord(userId, habitId, date, body) {
  if (!isValidDate(date)) throw new ApiError(400, 'Enter a valid date.');
  if (date > readToday(body?.today) || date > getLatestPossibleDate()) {
    throw new ApiError(400, 'You cannot record progress for a future date.');
  }

  const form = new FormReader(body);
  const values = {
    completed: form.body.completed === true,
    minutes: form.wholeNumber('minutes', { label: 'Time spent', min: 0, max: MINUTES_IN_A_DAY }) ?? 0,
    note: form.text('note', { label: 'Note', max: 300 }),
  };
  form.throwIfInvalid();
  if (!values.completed && values.minutes === 0 && !values.note) {
    form.fail('minutes', 'Enter the time spent, add a note, or mark the habit as completed.');
    form.throwIfInvalid();
  }

  const key = { user: userId, habit: habitId, date };
  const updated = await HabitRecord.findOneAndUpdate(key, { $set: values }, { returnDocument: 'after' }).lean();
  if (updated) return toPublicRecord(updated);

  const habit = await findOwn(userId, habitId);
  if (isArchivedOn(habit, date)) throw new ApiError(400, 'This habit was archived on that date.');

  const { name: habitName, category, dailyTarget } = habit;
  // An upsert together with the unique index means two quick clicks still give one record.
  const created = await HabitRecord.findOneAndUpdate(
    key,
    { $set: values, $setOnInsert: { habitName, category, dailyTarget } },
    { upsert: true, returnDocument: 'after' }
  ).lean();
  return toPublicRecord(created);
}

export async function deleteRecord(userId, habitId, date) {
  if (!isValidDate(date)) throw new ApiError(400, 'Enter a valid date.');
  const result = await HabitRecord.deleteOne({ user: userId, habit: habitId, date });
  if (result.deletedCount === 0) throw new ApiError(404, 'There is no entry for that day.');
}
