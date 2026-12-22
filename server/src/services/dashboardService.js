import { Application, IN_PROGRESS_STATUSES } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';
import { Resource } from '../models/Resource.js';
import { Revision } from '../models/Revision.js';
import { readToday } from '../utils/validation.js';
import { getCodingSummary } from './codingService.js';
import { getHabitSummary } from './habitProgressService.js';

const LIST_SIZE = 5;

export async function getDashboardSummary(user, query) {
  const userId = user._id;
  const today = readToday(query.today);
  const [placement, learning, revision, habits, coding] = await Promise.all([
    getPlacementSummary(userId, today),
    getLearningSummary(userId),
    getRevisionSummary(userId, today),
    getHabitSummary(user, today),
    getCodingSummary(userId),
  ]);
  return { ...placement, learning, revision, habits, coding };
}

async function getPlacementSummary(userId, today) {
  const own = { user: userId };
  const inProgress = { ...own, status: { $in: IN_PROGRESS_STATUSES } };

  const [opportunities, bookmarked, applications, applicationsInProgress, deadlines, interviews, activity] =
    await Promise.all([
      Opportunity.countDocuments(own),
      Opportunity.countDocuments({ ...own, bookmarked: true }),
      Application.countDocuments(own),
      Application.countDocuments(inProgress),
      Opportunity.find({ ...own, deadline: { $gte: today } })
        .sort({ deadline: 1, _id: 1 }).limit(LIST_SIZE).select('company title deadline').lean(),
      Application.find({ ...inProgress, interviewDate: { $gte: today } })
        .sort({ interviewDate: 1, _id: 1 }).limit(LIST_SIZE).select('company role interviewDate').lean(),
      // Turn every status change into its own row, then keep the latest ones.
      Application.aggregate([
        { $match: own },
        { $unwind: '$history' },
        { $sort: { 'history.changedAt': -1 } },
        { $limit: LIST_SIZE },
        { $project: { company: 1, role: 1, status: '$history.status', changedAt: '$history.changedAt' } },
      ]),
    ]);

  const applied = await Application.find({ ...own, opportunity: { $in: deadlines.map((item) => item._id) } })
    .select('opportunity').lean();
  const appliedIds = new Set(applied.map((item) => String(item.opportunity)));

  return {
    totals: { opportunities, bookmarked, applications, applicationsInProgress },
    upcomingDeadlines: deadlines.map(({ _id, ...item }) => ({
      id: String(_id), ...item, applied: appliedIds.has(String(_id)),
    })),
    upcomingInterviews: interviews.map(({ _id, ...item }) => ({ id: String(_id), ...item })),
    recentActivity: activity.map(({ _id, ...item }) => ({ applicationId: String(_id), ...item })),
  };
}

async function getLearningSummary(userId) {
  const own = { user: userId };
  const completed = { ...own, status: 'Completed' };
  const lastCompletedFirst = { completedOn: -1, updatedAt: -1 };

  const [resources, resourcesCompleted, resourcesInProgress, lastResources, lastRevisions] = await Promise.all([
    Resource.countDocuments(own),
    Resource.countDocuments(completed),
    Resource.countDocuments({ ...own, status: 'In Progress' }),
    Resource.find(completed).sort(lastCompletedFirst).limit(LIST_SIZE).lean(),
    Revision.find({ ...own, status: 'Revised' }).sort(lastCompletedFirst).limit(LIST_SIZE).lean(),
  ]);

  // Finished resources and revised topics together, latest first.
  const recentlyCompleted = [
    ...lastResources.map((item) => ({ ...item, kind: 'resource' })),
    ...lastRevisions.map((item) => ({ ...item, kind: 'revision', title: item.topic, topic: item.subject })),
  ]
    .sort((a, b) => b.completedOn.localeCompare(a.completedOn) || b.updatedAt - a.updatedAt)
    .slice(0, LIST_SIZE)
    .map(({ _id, kind, title, topic, completedOn }) => ({ id: String(_id), kind, title, topic, completedOn }));

  return {
    totals: { resources, completed: resourcesCompleted, inProgress: resourcesInProgress },
    recentlyCompleted,
  };
}

async function getRevisionSummary(userId, today) {
  const pending = { user: userId, status: { $ne: 'Revised' } };
  const upcoming = { ...pending, revisionDate: { $gte: today } };
  const overdue = { ...pending, revisionDate: { $lt: today } };
  const findNext = (filter) =>
    Revision.find(filter).sort({ revisionDate: 1, _id: 1 }).limit(LIST_SIZE).select('topic subject revisionDate').lean();

  const [pendingCount, upcomingCount, overdueCount, upcomingItems, overdueItems] = await Promise.all([
    Revision.countDocuments(pending),
    Revision.countDocuments(upcoming),
    Revision.countDocuments(overdue),
    findNext(upcoming),
    findNext(overdue),
  ]);
  const toItem = ({ _id, topic, subject, revisionDate }) => ({ id: String(_id), topic, subject, revisionDate });

  return {
    totals: { pending: pendingCount, upcoming: upcomingCount, overdue: overdueCount },
    upcoming: upcomingItems.map(toItem),
    overdue: overdueItems.map(toItem),
  };
}
