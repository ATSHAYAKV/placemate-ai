import { PRIORITIES, Revision, REVISION_STATUSES } from '../models/Revision.js';
import { ApiError } from '../utils/ApiError.js';
import { buildExactMatch, findPage, listUsedValues, readChoice } from '../utils/listQuery.js';
import { FormReader, readToday } from '../utils/validation.js';

const MAX_BULK_TOPICS = 10;

const notFound = () => new ApiError(404, 'We could not find that revision topic.');

function readRevision(body) {
  const form = new FormReader(body);
  const values = {
    topic: form.text('topic', { label: 'Topic', required: true, max: 160 }),
    subject: form.text('subject', { label: 'Subject', max: 60 }),
    description: form.text('description', { label: 'Description', max: 500 }),
    priority: form.choice('priority', { label: 'Priority', options: PRIORITIES, fallback: 'Medium' }),
    revisionDate: form.date('revisionDate', { label: 'Revision date', required: true }),
    status: form.choice('status', { label: 'Status', options: REVISION_STATUSES, fallback: 'Not Started' }),
    completedOn: form.date('completedOn', { label: 'Completion date' }),
  };
  form.throwIfInvalid();
  return values;
}

function changeStatus(revision, status, { completedOn, today }) {
  revision.status = status;
  // Use the date the user chose, or the one already saved, or today.
  revision.completedOn = status === 'Revised' ? completedOn || revision.completedOn || readToday(today) : null;
}

function toPublic({ _id, user, __v, ...fields }) {
  return { id: String(_id), ...fields };
}

async function findOwn(userId, id) {
  const revision = await Revision.findOne({ _id: id, user: userId });
  if (!revision) throw notFound();
  return revision;
}

// Each view is a condition added to the other filters. A topic due today is still upcoming.
function getViews(today) {
  const pending = { status: { $ne: 'Revised' } };
  return {
    all: {},
    upcoming: { ...pending, revisionDate: { $gte: today } },
    overdue: { ...pending, revisionDate: { $lt: today } },
    revised: { status: 'Revised' },
  };
}

export async function listRevisions(userId, query) {
  const filter = { user: userId, ...buildExactMatch(query.subject, 'subject') };
  const priority = readChoice(query.priority, PRIORITIES);
  if (priority) filter.priority = priority;

  const views = getViews(readToday(query.today));
  const view = readChoice(query.view, Object.keys(views)) || 'all';
  const conditions = [filter, views[view]];
  const status = readChoice(query.status, REVISION_STATUSES);
  if (status) conditions.push({ status });

  // completedOn is empty for pending topics, so sorting by it first keeps them above the finished ones.
  const direction = query.sort === 'latest' ? -1 : 1;
  const sort =
    view === 'revised'
      ? { completedOn: -1, _id: -1 }
      : { completedOn: 1, revisionDate: direction, _id: direction };

  const [result, ...counts] = await Promise.all([
    findPage(Revision, { $and: conditions }, sort, query),
    ...Object.values(views).map((condition) => Revision.countDocuments({ $and: [filter, condition] })),
  ]);
  return {
    ...result,
    items: result.items.map(toPublic),
    viewCounts: Object.fromEntries(Object.keys(views).map((name, index) => [name, counts[index]])),
  };
}

export const listSubjects = (userId) => listUsedValues(Revision, userId, 'subject');
export const listTopicNames = (userId) => listUsedValues(Revision, userId, 'topic');

export async function getRevision(userId, id) {
  return toPublic((await findOwn(userId, id)).toObject());
}

export async function createRevision(userId, body) {
  const { status, completedOn, ...values } = readRevision(body);
  if (status !== 'Revised' && (await isWaiting(userId, values))) {
    throw new ApiError(409, 'This topic is already waiting in your planner.', { topic: 'Already in your planner for this subject.' });
  }

  const revision = new Revision({ ...values, user: userId });
  changeStatus(revision, status, { completedOn, today: body.today });
  await revision.save();
  return toPublic(revision.toObject());
}

// A topic that was revised before may be added again, to go over it once more.
async function isWaiting(userId, { topic, subject }) {
  return Revision.exists({
    user: userId,
    status: { $ne: 'Revised' },
    ...buildExactMatch(topic, 'topic'),
    ...(subject ? buildExactMatch(subject, 'subject') : { subject: '' }),
  });
}

// Adds several topics of one subject with the same date: all of them, or none if something is invalid.
// Topics that are already in the planner, under any subject, are skipped.
export async function createRevisions(userId, body) {
  const form = new FormReader(body);
  const subject = form.text('subject', { label: 'Subject', required: true, max: 60 });
  const topics = form.list('topics', { label: 'Topics', maxItems: MAX_BULK_TOPICS, maxLength: 160 });
  const revisionDate = form.date('revisionDate', { label: 'Revision date', required: true });
  if (topics.length === 0 && !form.fields.topics) form.fail('topics', 'Choose at least one topic.');
  form.throwIfInvalid();

  const existing = new Set((await listTopicNames(userId)).map((name) => name.toLowerCase()));
  const isNew = (topic) => !existing.has(topic.toLowerCase());
  const created = await Revision.insertMany(
    topics.filter(isNew).map((topic) => ({ user: userId, topic, subject, revisionDate, priority: 'Medium', status: 'Not Started' }))
  );
  return { items: created.map((revision) => toPublic(revision.toObject())), skipped: topics.filter((topic) => !isNew(topic)) };
}

export async function updateRevision(userId, id, body) {
  const revision = await findOwn(userId, id);
  const { status, completedOn, ...values } = readRevision(body);
  revision.set(values);
  changeStatus(revision, status, { completedOn, today: body.today });
  await revision.save();
  return toPublic(revision.toObject());
}

export async function updateRevisionStatus(userId, id, body) {
  const revision = await findOwn(userId, id);
  if (!REVISION_STATUSES.includes(body?.status)) throw new ApiError(400, 'Choose a valid status.');
  changeStatus(revision, body.status, { today: body.today });
  await revision.save();
  return toPublic(revision.toObject());
}

export async function rescheduleRevision(userId, id, body) {
  const revision = await findOwn(userId, id);
  const form = new FormReader(body);
  const revisionDate = form.date('revisionDate', { label: 'Revision date', required: true });
  form.throwIfInvalid();
  if (revision.status === 'Revised') {
    throw new ApiError(400, 'This topic is already revised. Change its status before choosing a new date.');
  }

  revision.revisionDate = revisionDate;
  await revision.save();
  return toPublic(revision.toObject());
}

export async function deleteRevision(userId, id) {
  const result = await Revision.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
}
