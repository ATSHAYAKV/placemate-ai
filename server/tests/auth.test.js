import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { startTestServer } from './helpers.js';

const student = { name: 'Test Student', email: 'student@example.com', password: 'correct-horse' };
let api;
let token;

before(async () => { api = await startTestServer(); });
after(() => api?.stop());

test('register creates a user with zero progress and never returns the hash', async () => {
  const { status, body } = await api.request('POST', '/auth/register', {
    body: { ...student, email: '  Student@Example.com ', gamification: { xp: 9999 } },
  });
  assert.equal(status, 201);
  assert.equal(body.user.email, student.email);
  assert.deepEqual(body.user.gamification, { xp: 0, level: 1, currentStreak: 0, longestStreak: 0 });
  assert.ok(body.user.createdAt);
  assert.doesNotMatch(JSON.stringify(body), /password|\$2b\$/i);
  token = body.token;
});

test('the password is stored as a bcrypt hash', async () => {
  const saved = await mongoose.connection.collection('users').findOne({ email: student.email });
  assert.match(saved.passwordHash, /^\$2b\$12\$/);
  assert.equal(saved.password, undefined);
});

test('register rejects a duplicate email', async () => {
  const { status, body } = await api.request('POST', '/auth/register', { body: student });
  assert.equal(status, 409);
  assert.ok(body.error.fields.email);
});

test('two sign-ups at the same time create only one account', async () => {
  const body = { ...student, email: 'race@example.com' };
  const results = await Promise.all([1, 2].map(() => api.request('POST', '/auth/register', { body })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test('register validates every field', async () => {
  const { status, body } = await api.request('POST', '/auth/register', {
    body: { name: ' ', email: 'nope', password: 'short' },
  });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields).sort(), ['email', 'name', 'password']);

  const tooLong = await api.request('POST', '/auth/register', {
    body: { ...student, email: 'long@example.com', password: 'a'.repeat(73) },
  });
  assert.equal(tooLong.status, 400);
});

test('missing and malformed bodies return 400', async () => {
  assert.equal((await api.request('POST', '/auth/login')).status, 400);
  assert.equal((await api.request('POST', '/auth/login', { rawBody: '{bad' })).status, 400);
});

test('login works, ignoring email case', async () => {
  const { status, body } = await api.request('POST', '/auth/login', {
    body: { email: 'STUDENT@example.com', password: student.password },
  });
  assert.equal(status, 200);
  assert.ok(body.token);
  assert.doesNotMatch(JSON.stringify(body), /password|\$2b\$/i);
});

test('wrong password and unknown email give the same answer', async () => {
  const wrong = await api.request('POST', '/auth/login', { body: { email: student.email, password: 'wrong-one' } });
  const unknown = await api.request('POST', '/auth/login', { body: { email: 'x@example.com', password: 'wrong-one' } });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong, unknown);
});

test('login rejects MongoDB query objects', async () => {
  const { status } = await api.request('POST', '/auth/login', {
    body: { email: { $ne: null }, password: { $ne: null } },
  });
  assert.equal(status, 400);
});

test('me returns the logged-in user', async () => {
  const { status, body } = await api.request('GET', '/auth/me', { token });
  assert.equal(status, 200);
  assert.equal(body.user.name, student.name);
  assert.doesNotMatch(JSON.stringify(body), /password|\$2b\$/i);
});

test('me rejects missing, forged and expired tokens', async () => {
  const { sub } = jwt.decode(token);
  const forged = jwt.sign({}, 'another-secret', { subject: sub });
  const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: sub, expiresIn: -10 });
  for (const badToken of [undefined, 'garbage', forged, expired]) {
    assert.equal((await api.request('GET', '/auth/me', { token: badToken })).status, 401);
  }
});

test('me rejects the token of a deleted user', async () => {
  const created = await api.request('POST', '/auth/register', { body: { ...student, email: 'gone@example.com' } });
  await mongoose.connection.collection('users').deleteOne({ email: 'gone@example.com' });
  assert.equal((await api.request('GET', '/auth/me', { token: created.body.token })).status, 401);
});
