import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

const details = {
  name: 'New Name', college: 'City College', degree: 'B.Tech', department: 'CSE', graduationYear: '2027',
  skills: ['Java', ' java ', 'SQL', ''], preferredRoles: ['Backend Developer'],
  resumeUrl: 'https://example.com/resume.pdf', bio: 'Hello',
};
let api, asUser, asOther;

before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

test('profile changes are saved, and repeated skills are removed', async () => {
  assert.equal((await asUser('PUT', '/profile', details)).status, 200);
  const { user } = (await asUser('GET', '/auth/me')).body;
  assert.equal(user.name, 'New Name');
  assert.deepEqual(user.profile, {
    college: 'City College', degree: 'B.Tech', department: 'CSE', graduationYear: 2027,
    skills: ['Java', 'SQL'], preferredRoles: ['Backend Developer'],
    resumeUrl: 'https://example.com/resume.pdf', bio: 'Hello',
  });
});

test('only your own name and profile can change', async () => {
  const other = (await asOther('GET', '/auth/me')).body.user;
  const { status, body } = await asUser('PUT', '/profile', {
    ...details, id: other.id, _id: other.id, email: 'hacked@example.com', gamification: { xp: 500 }, passwordHash: 'x',
  });
  assert.equal(status, 200);
  assert.equal(body.user.email, 'user@example.com');
  assert.equal(body.user.gamification.xp, 0);
  assert.deepEqual((await asOther('GET', '/auth/me')).body.user, other);

  const login = await api.request('POST', '/auth/login', { body: { email: 'user@example.com', password: 'long-enough' } });
  assert.equal(login.status, 200);
});

test('invalid profile details are rejected', async () => {
  const { status, body } = await asUser('PUT', '/profile', {
    name: '', graduationYear: 'soon', skills: 'Java', resumeUrl: 'javascript:alert(1)',
  });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields).sort(), ['graduationYear', 'name', 'resumeUrl', 'skills']);
});

test('profile needs a login', async () => {
  assert.equal((await api.request('PUT', '/profile', { body: details })).status, 401);
});
