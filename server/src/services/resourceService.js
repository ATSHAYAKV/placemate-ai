import { DIFFICULTIES, Resource, RESOURCE_STATUSES, RESOURCE_TYPES } from '../models/Resource.js';
import { ApiError } from '../utils/ApiError.js';
import { buildExactMatch, buildSearch, findPage, listUsedValues, readChoice } from '../utils/listQuery.js';
import { FormReader, readToday } from '../utils/validation.js';

// Alphabetical order happens to be Completed, In Progress, Not Started.
const SORT_ORDERS = {
  newest: { createdAt: -1, _id: -1 },
  unfinished: { status: -1, createdAt: -1, _id: -1 },
  completed: { status: 1, createdAt: -1, _id: -1 },
};

const notFound = () => new ApiError(404, 'We could not find that resource.');

function readResource(body) {
  const form = new FormReader(body);
  const values = {
    title: form.text('title', { label: 'Title', required: true, max: 200 }),
    url: form.url('url', { label: 'Link', required: true }),
    type: form.choice('type', { label: 'Type', options: RESOURCE_TYPES, fallback: RESOURCE_TYPES[0] }),
    topic: form.text('topic', { label: 'Topic', max: 60 }),
    description: form.text('description', { label: 'Description', max: 500 }),
    difficulty: form.choice('difficulty', { label: 'Difficulty', options: DIFFICULTIES, fallback: 'Beginner' }),
    status: form.choice('status', { label: 'Status', options: RESOURCE_STATUSES, fallback: 'Not Started' }),
  };
  form.throwIfInvalid();
  return values;
}

function changeStatus(resource, status, today) {
  resource.status = status;
  // Keep the first completion date when a finished resource is saved again.
  resource.completedOn = status === 'Completed' ? resource.completedOn || readToday(today) : null;
}

function toPublic({ _id, user, __v, ...fields }) {
  return { id: String(_id), ...fields };
}

async function findOwn(userId, id) {
  const resource = await Resource.findOne({ _id: id, user: userId });
  if (!resource) throw notFound();
  return resource;
}

export async function listResources(userId, query) {
  const filter = {
    user: userId,
    ...buildSearch(query.search, ['title', 'topic']),
    ...buildExactMatch(query.topic, 'topic'),
  };
  const type = readChoice(query.type, RESOURCE_TYPES);
  const status = readChoice(query.status, RESOURCE_STATUSES);
  if (type) filter.type = type;
  if (status) filter.status = status;

  const sort = SORT_ORDERS[readChoice(query.sort, Object.keys(SORT_ORDERS)) || 'newest'];
  const result = await findPage(Resource, filter, sort, query);
  return { ...result, items: result.items.map(toPublic) };
}

export const listTopics = (userId) => listUsedValues(Resource, userId, 'topic');

export async function getResource(userId, id) {
  return toPublic((await findOwn(userId, id)).toObject());
}

export async function createResource(userId, body) {
  const { status, ...values } = readResource(body);
  const resource = new Resource({ ...values, user: userId });
  changeStatus(resource, status, body.today);
  await resource.save();
  return toPublic(resource.toObject());
}

export async function updateResource(userId, id, body) {
  const resource = await findOwn(userId, id);
  const { status, ...values } = readResource(body);
  resource.set(values);
  changeStatus(resource, status, body.today);
  await resource.save();
  return toPublic(resource.toObject());
}

export async function updateResourceStatus(userId, id, body) {
  const resource = await findOwn(userId, id);
  if (!RESOURCE_STATUSES.includes(body?.status)) throw new ApiError(400, 'Choose a valid status.');
  changeStatus(resource, body.status, body.today);
  await resource.save();
  return toPublic(resource.toObject());
}

export async function deleteResource(userId, id) {
  const result = await Resource.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
}
