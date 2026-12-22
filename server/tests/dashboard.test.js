import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

let api, asUser, asOther;
before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

const empty = {
  totals: { opportunities: 0, bookmarked: 0, applications: 0, applicationsInProgress: 0 },
  upcomingDeadlines: [], upcomingInterviews: [], recentActivity: [],
  learning: { totals: { resources: 0, completed: 0, inProgress: 0 }, recentlyCompleted: [] },
  revision: { totals: { pending: 0, upcoming: 0, overdue: 0 }, upcoming: [], overdue: [] },
  coding: { github: null, leetcode: null },
};

test('a new user has an empty dashboard', async () => {
  const { habits, ...body } = (await asUser('GET', '/dashboard')).body;
  assert.deepEqual(body, empty);
  assert.deepEqual([habits.activeHabits, habits.weekMinutes, habits.streaks.current], [0, 0, 0]);
});

test('the dashboard shows real totals, deadlines, interviews and activity', async () => {
  const add = async (company, deadline) =>
    (await asUser('POST', '/opportunities', { company, title: 'Engineer', deadline })).body.opportunity.id;
  await add('Past', '2026-06-14');
  const later = await add('Later', '2026-07-01');
  const today = await add('Today', '2026-06-15');
  await add('No deadline');
  await asUser('PATCH', `/opportunities/${later}/bookmark`, { bookmarked: true });

  const apply = async (company, extra) => (await asUser('POST', '/applications', {
    company, role: 'Engineer', appliedOn: '2026-06-01', ...extra,
  })).body.application.id;
  const first = await apply('Today', { opportunityId: today, interviewDate: '2026-06-20' });
  await apply('Closed', { status: 'Rejected', interviewDate: '2026-06-21' });
  await asUser('PATCH', `/applications/${first}/status`, { status: 'Interview' });

  const { body } = await asUser('GET', '/dashboard?today=2026-06-15');
  assert.deepEqual(body.totals, { opportunities: 4, bookmarked: 1, applications: 2, applicationsInProgress: 1 });
  assert.deepEqual(body.upcomingDeadlines.map((item) => [item.company, item.applied]), [['Today', true], ['Later', false]]);
  assert.deepEqual(body.upcomingInterviews.map((item) => item.company), ['Today']);
  assert.deepEqual(body.recentActivity.map((item) => [item.company, item.status]),
    [['Today', 'Interview'], ['Closed', 'Rejected'], ['Today', 'Applied']]);
});

test('the dashboard shows real learning and revision data', async () => {
  const addResource = (title, status, today) =>
    asUser('POST', '/resources', { title, url: 'https://example.com', topic: 'Java', status, today });
  await addResource('Old course', 'Completed', '2026-06-01');
  await addResource('New video', 'Completed', '2026-06-14');
  await addResource('Current docs', 'In Progress');
  await addResource('Later', 'Not Started');

  const addRevision = (topic, revisionDate, extra) =>
    asUser('POST', '/revisions', { topic, subject: 'OS', revisionDate, ...extra });
  await addRevision('Late', '2026-06-10');
  await addRevision('Due today', '2026-06-15', { status: 'Learning' });
  await addRevision('Next week', '2026-06-22');
  await addRevision('Done', '2026-06-05', { status: 'Revised', completedOn: '2026-06-05' });

  const { learning, revision } = (await asUser('GET', '/dashboard?today=2026-06-15')).body;
  assert.deepEqual(learning.totals, { resources: 4, completed: 2, inProgress: 1 });
  assert.deepEqual(learning.recentlyCompleted.map((item) => [item.kind, item.title, item.topic, item.completedOn]), [
    ['resource', 'New video', 'Java', '2026-06-14'],
    ['revision', 'Done', 'OS', '2026-06-05'],
    ['resource', 'Old course', 'Java', '2026-06-01'],
  ]);
  assert.deepEqual(revision.totals, { pending: 3, upcoming: 2, overdue: 1 });
  assert.deepEqual(revision.upcoming.map((item) => item.topic), ['Due today', 'Next week']);
  assert.deepEqual(revision.overdue.map((item) => item.topic), ['Late']);
});

test('the dashboard never includes other users, and needs a login', async () => {
  const { habits, ...body } = (await asOther('GET', '/dashboard?today=2026-06-15')).body;
  assert.deepEqual(body, empty);
  assert.equal(habits.activeHabits, 0);
  assert.equal((await api.request('GET', '/dashboard')).status, 401);
});
