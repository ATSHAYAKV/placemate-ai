import { Application } from '../models/Application.js';
import { JOB_TYPES, Opportunity, WORK_MODES } from '../models/Opportunity.js';
import { ApiError } from '../utils/ApiError.js';
import { buildSearch, readChoice, readPaging } from '../utils/listQuery.js';
import { FormReader, isValidDate } from '../utils/validation.js';

const NEWEST_FIRST = { createdAt: -1, _id: -1 };
const DEADLINE_FIRST = { deadline: 1, _id: -1 };

const notFound = () => new ApiError(404, 'We could not find that opportunity.');

function readOpportunity(body) {
  const form = new FormReader(body);
  const values = {
    company: form.text('company', { label: 'Company', required: true, max: 120 }),
    title: form.text('title', { label: 'Job title', required: true, max: 160 }),
    description: form.text('description', { label: 'Description', max: 10_000 }),
    jobType: form.choice('jobType', { label: 'Job type', options: JOB_TYPES, fallback: 'Full-time' }),
    location: form.text('location', { label: 'Location', max: 160 }),
    workMode: form.choice('workMode', { label: 'Work mode', options: WORK_MODES, fallback: 'On-site' }),
    salary: form.text('salary', { label: 'Salary', max: 100 }),
    eligibility: form.text('eligibility', { label: 'Eligibility', max: 2000 }),
    requiredSkills: form.list('requiredSkills', { label: 'Required skills' }),
    deadline: form.date('deadline', { label: 'Deadline' }),
    applicationUrl: form.url('applicationUrl', { label: 'Application link' }),
    sourceUrl: form.url('sourceUrl', { label: 'Source link' }),
  };
  form.throwIfInvalid();
  return values;
}

function toPublic(opportunity, applicationId = null) {
  const { _id, user, __v, ...fields } = opportunity;
  return { id: String(_id), ...fields, applicationId: applicationId && String(applicationId) };
}

// Adds the id of the matching application, so the UI knows which jobs are already tracked.
async function withApplicationIds(userId, opportunities) {
  const applications = await Application.find({
    user: userId,
    opportunity: { $in: opportunities.map((item) => item._id) },
  }).select('opportunity').lean();
  const idByOpportunity = new Map(applications.map((item) => [String(item.opportunity), item._id]));
  return opportunities.map((item) => toPublic(item, idByOpportunity.get(String(item._id))));
}

export async function listOpportunities(userId, query) {
  const filter = { user: userId, ...buildSearch(query.search, ['company', 'title', 'location', 'requiredSkills']) };

  const jobType = readChoice(query.jobType, JOB_TYPES);
  const workMode = readChoice(query.workMode, WORK_MODES);
  if (jobType) filter.jobType = jobType;
  if (workMode) filter.workMode = workMode;
  if (query.bookmarked === 'true') filter.bookmarked = true;

  // "openOn" is the user's own date. Jobs without a deadline count as open.
  if (isValidDate(query.openOn)) filter.$and = [{ $or: [{ deadline: null }, { deadline: { $gte: query.openOn } }] }];

  const { page, limit } = readPaging(query);
  const sortByDeadline = query.sort === 'deadline';
  // Jobs without a deadline would sort first, so leave them out of this view.
  if (sortByDeadline) filter.deadline = { $ne: null };

  const [items, total] = await Promise.all([
    Opportunity.find(filter)
      .sort(sortByDeadline ? DEADLINE_FIRST : NEWEST_FIRST)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Opportunity.countDocuments(filter),
  ]);
  return { items: await withApplicationIds(userId, items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

// A short list for the "related opportunity" menu in the application form.
export async function listOpportunityOptions(userId) {
  const items = await Opportunity.find({ user: userId }).select('company title').sort(NEWEST_FIRST).lean();
  const complete = await withApplicationIds(userId, items);
  return complete.map(({ id, company, title, applicationId }) => ({ id, company, title, applicationId }));
}

export async function getOpportunity(userId, id) {
  const opportunity = await Opportunity.findOne({ _id: id, user: userId }).lean();
  if (!opportunity) throw notFound();
  return (await withApplicationIds(userId, [opportunity]))[0];
}

// A future job-source integration can call this too: it only needs to map
// a job from that source to the same fields as the form.
export async function createOpportunity(userId, body) {
  const opportunity = await Opportunity.create({ ...readOpportunity(body), user: userId });
  return toPublic(opportunity.toObject());
}

export async function updateOpportunity(userId, id, body) {
  const result = await Opportunity.updateOne({ _id: id, user: userId }, { $set: readOpportunity(body) });
  if (result.matchedCount === 0) throw notFound();
  return getOpportunity(userId, id);
}

export async function setBookmark(userId, id, body) {
  if (typeof body?.bookmarked !== 'boolean') throw new ApiError(400, 'bookmarked must be true or false.');
  const result = await Opportunity.updateOne({ _id: id, user: userId }, { $set: { bookmarked: body.bookmarked } });
  if (result.matchedCount === 0) throw notFound();
  return getOpportunity(userId, id);
}

export async function deleteOpportunity(userId, id) {
  const result = await Opportunity.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
  // Keep the application itself: it has its own copy of the company and role.
  await Application.updateMany({ user: userId, opportunity: id }, { $set: { opportunity: null } });
}
