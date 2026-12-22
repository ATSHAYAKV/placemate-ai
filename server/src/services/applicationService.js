import { Application, STATUSES } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';
import { ApiError } from '../utils/ApiError.js';
import { buildSearch, readChoice, readPaging } from '../utils/listQuery.js';
import { FormReader, isValidId } from '../utils/validation.js';

const notFound = () => new ApiError(404, 'We could not find that application.');

async function readApplication(userId, body) {
  const form = new FormReader(body);
  const values = {
    opportunity: body?.opportunityId || null,
    company: form.text('company', { label: 'Company', required: true, max: 120 }),
    role: form.text('role', { label: 'Role', required: true, max: 160 }),
    appliedOn: form.date('appliedOn', { label: 'Application date', required: true }),
    status: form.choice('status', { label: 'Status', options: STATUSES, fallback: 'Applied' }),
    interviewDate: form.date('interviewDate', { label: 'Interview date' }),
    notes: form.text('notes', { label: 'Notes', max: 5000 }),
  };

  if (values.opportunity) {
    const isOwn =
      isValidId(values.opportunity) && (await Opportunity.exists({ _id: values.opportunity, user: userId }));
    if (!isOwn) form.fail('opportunityId', 'Choose one of your saved opportunities.');
  }
  form.throwIfInvalid();
  return values;
}

function changeStatus(application, status) {
  if (application.status === status && application.history.length > 0) return;
  application.status = status;
  application.history.push({ status, changedAt: new Date() });
}

async function save(application) {
  try {
    await application.save();
  } catch (error) {
    // The unique index in Application.js caught a duplicate.
    if (error.code === 11000) {
      throw new ApiError(409, 'You are already tracking an application for this opportunity.', {
        opportunityId: 'Already tracked. Open the existing application instead.',
      });
    }
    throw error;
  }
}

function toPublic(application) {
  const { _id, user, __v, opportunity, ...fields } = application;
  return {
    id: String(_id),
    ...fields,
    opportunity: opportunity && { id: String(opportunity._id), company: opportunity.company, title: opportunity.title },
  };
}

export async function listApplications(userId, query) {
  const searchFilter = { user: userId, ...buildSearch(query.search, ['company', 'role']) };
  const status = readChoice(query.status, STATUSES);
  const filter = status ? { ...searchFilter, status } : searchFilter;
  const { page, limit } = readPaging(query);

  const [items, total, groups] = await Promise.all([
    Application.find(filter)
      .sort({ appliedOn: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('opportunity', 'company title')
      .lean(),
    Application.countDocuments(filter),
    // How many match the search in each status, for the filter buttons.
    Application.aggregate([{ $match: searchFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const statusCounts = Object.fromEntries(STATUSES.map((name) => [name, 0]));
  for (const group of groups) statusCounts[group._id] = group.count;
  return { items: items.map(toPublic), total, page, pages: Math.max(1, Math.ceil(total / limit)), statusCounts };
}

export async function getApplication(userId, id) {
  const application = await Application.findOne({ _id: id, user: userId })
    .populate('opportunity', 'company title')
    .lean();
  if (!application) throw notFound();
  return toPublic(application);
}

export async function createApplication(userId, body) {
  const { status, ...values } = await readApplication(userId, body);
  const application = new Application({ ...values, user: userId });
  changeStatus(application, status);
  await save(application);
  return getApplication(userId, application.id);
}

export async function updateApplication(userId, id, body) {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw notFound();

  const { status, ...values } = await readApplication(userId, body);
  application.set(values);
  changeStatus(application, status);
  await save(application);
  return getApplication(userId, id);
}

export async function updateStatus(userId, id, body) {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw notFound();
  if (!STATUSES.includes(body?.status)) throw new ApiError(400, 'Choose a valid status.');

  changeStatus(application, body.status);
  await save(application);
  return getApplication(userId, id);
}

export async function deleteApplication(userId, id) {
  const result = await Application.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
}
