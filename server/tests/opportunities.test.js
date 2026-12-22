import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const job = {
  company: 'Acme', title: 'Backend Engineer', description: 'Build APIs', jobType: 'Full-time', location: 'Chennai',
  workMode: 'Hybrid', salary: '8 LPA', eligibility: '7 CGPA', requiredSkills: ['Node.js', 'C++'],
  deadline: '2030-01-15', applicationUrl: 'https://acme.example/apply', sourceUrl: 'https://jobs.example/1',
};
let api, asUser, asOther, id;
const list = async (query = '') => (await asUser('GET', `/opportunities${query}`)).body;
const titles = async (query) => (await list(query)).items.map((item) => item.title);

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

test('create and read an opportunity', async () => {
  const created = await asUser('POST', '/opportunities', job);
  assert.equal(created.status, 201);
  id = created.body.opportunity.id;

  const { opportunity } = (await asUser('GET', `/opportunities/${id}`)).body;
  for (const [name, value] of Object.entries(job)) assert.deepEqual(opportunity[name], value, name);
  assert.equal(opportunity.bookmarked, false);
  assert.equal(opportunity.applicationId, null);
  assert.equal(opportunity.user, undefined);
});

test('invalid opportunities are rejected', async () => {
  const { status, body } = await asUser('POST', '/opportunities', {
    jobType: 'Gig', workMode: 'Moon', deadline: '2030-02-30', applicationUrl: 'javascript:alert(1)', sourceUrl: 'nope',
  });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields).sort(),
    ['applicationUrl', 'company', 'deadline', 'jobType', 'sourceUrl', 'title', 'workMode']);
});

test('update changes the opportunity but not its owner', async () => {
  const { status, body } = await asUser('PUT', `/opportunities/${id}`, { ...job, salary: '10 LPA', user: 'someone' });
  assert.equal(status, 200);
  assert.equal(body.opportunity.salary, '10 LPA');
  assert.equal((await asUser('PUT', `/opportunities/${id}`, { ...job, title: '' })).status, 400);
});

test('bookmark can be switched on and survives an edit', async () => {
  const { body } = await asUser('PATCH', `/opportunities/${id}/bookmark`, { bookmarked: true });
  assert.equal(body.opportunity.bookmarked, true);
  assert.equal((await asUser('PUT', `/opportunities/${id}`, job)).body.opportunity.bookmarked, true);
  assert.equal((await asUser('PATCH', `/opportunities/${id}/bookmark`, { bookmarked: 'yes' })).status, 400);
});

test('search, filters, sorting and pages', async () => {
  await asUser('POST', '/opportunities', {
    company: 'Beta', title: 'UI Intern', jobType: 'Internship', workMode: 'Remote', deadline: '2020-01-01',
  });
  await asUser('POST', '/opportunities', { company: 'Gamma', title: 'Data Analyst', requiredSkills: ['SQL'] });

  assert.deepEqual(await titles(), ['Data Analyst', 'UI Intern', 'Backend Engineer']);
  assert.deepEqual(await titles('?search=c%2B%2B'), ['Backend Engineer']);
  assert.deepEqual(await titles('?search=beta'), ['UI Intern']);
  assert.deepEqual(await titles('?search=.*'), []);
  assert.deepEqual(await titles('?jobType=Internship&workMode=Remote'), ['UI Intern']);
  assert.deepEqual(await titles('?bookmarked=true'), ['Backend Engineer']);
  assert.deepEqual(await titles('?openOn=2025-01-01'), ['Data Analyst', 'Backend Engineer']);
  assert.deepEqual(await titles('?openOn=2025-01-01&search=acme'), ['Backend Engineer']);
  assert.deepEqual(await titles('?sort=deadline'), ['UI Intern', 'Backend Engineer']);
  assert.deepEqual(await titles('?sort=deadline&openOn=2025-01-01'), ['Backend Engineer']);

  const second = await list('?limit=2&page=2');
  assert.deepEqual([second.total, second.pages, second.items.length], [3, 2, 1]);
  assert.equal((await list('?page=-1&limit=abc&search[$ne]=x')).total, 3);
});

test('other users cannot see or change it', async () => {
  assert.equal((await asOther('GET', '/opportunities')).body.total, 0);
  const attempts = await Promise.all([
    asOther('GET', `/opportunities/${id}`),
    asOther('PUT', `/opportunities/${id}`, job),
    asOther('PATCH', `/opportunities/${id}/bookmark`, { bookmarked: false }),
    asOther('DELETE', `/opportunities/${id}`),
  ]);
  assert.deepEqual(attempts.map((result) => result.status), [404, 404, 404, 404]);
  assert.equal((await asUser('GET', `/opportunities/${id}`)).body.opportunity.bookmarked, true);
});

test('opportunities need a login, and bad ids return 404', async () => {
  assert.equal((await api.request('GET', '/opportunities')).status, 401);
  assert.equal((await api.request('POST', '/opportunities', { body: job })).status, 401);
  assert.equal((await asUser('GET', '/opportunities/not-an-id')).status, 404);
});

test('delete removes the opportunity', async () => {
  assert.equal((await asUser('DELETE', `/opportunities/${id}`)).status, 204);
  assert.equal((await asUser('GET', `/opportunities/${id}`)).status, 404);
  assert.equal((await asUser('DELETE', `/opportunities/${id}`)).status, 404);
});
