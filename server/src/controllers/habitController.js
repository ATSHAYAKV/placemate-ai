import * as progress from '../services/habitProgressService.js';
import * as habits from '../services/habitService.js';

export async function list(req, res) {
  res.json({ items: await habits.listHabits(req.user._id) });
}

export async function getOne(req, res) {
  res.json({ habit: await habits.getHabit(req.user._id, req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ habit: await habits.createHabit(req.user._id, req.body) });
}

export async function update(req, res) {
  res.json({ habit: await habits.updateHabit(req.user._id, req.params.id, req.body) });
}

export async function changeStatus(req, res) {
  res.json({ habit: await habits.setHabitStatus(req.user._id, req.params.id, req.body) });
}

export async function remove(req, res) {
  await habits.deleteHabit(req.user._id, req.params.id);
  res.status(204).end();
}

export async function saveRecord(req, res) {
  res.json({ record: await habits.saveRecord(req.user._id, req.params.id, req.params.date, req.body) });
}

export async function removeRecord(req, res) {
  await habits.deleteRecord(req.user._id, req.params.id, req.params.date);
  res.status(204).end();
}

export async function day(req, res) {
  res.json(await progress.getDay(req.user, req.params.date, req.query));
}

export async function week(req, res) {
  res.json(await progress.getWeekProgress(req.user, req.params.date, req.query));
}

export async function month(req, res) {
  res.json(await progress.getMonthProgress(req.user, req.params.month, req.query));
}

export async function stats(req, res) {
  res.json(await progress.getStats(req.user, req.query));
}

export async function setGoal(req, res) {
  res.json({ goal: await progress.setStudyGoal(req.user, req.body) });
}
