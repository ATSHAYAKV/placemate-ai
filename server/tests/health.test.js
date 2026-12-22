import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { startTestServer } from './helpers.js';

let api;
before(async () => { api = await startTestServer(); });
after(() => api?.stop());

test('health reports the server and database separately', async () => {
  const { status, body } = await api.request('GET', '/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.server.status, 'running');
  assert.equal(body.database.status, 'connected');
});

test('unknown routes return a JSON 404', async () => {
  const { status, body } = await api.request('GET', '/nothing-here');
  assert.equal(status, 404);
  assert.ok(body.error.message);
});

test('repeated failed logins are rate limited', async () => {
  const statuses = [];
  for (let attempt = 0; attempt < 21; attempt += 1) {
    statuses.push((await api.request('POST', '/auth/login', { body: {} })).status);
  }
  assert.equal(statuses[19], 400);
  assert.equal(statuses[20], 429);
});

test('without a database, health is degraded and auth returns 503', async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();

  const health = await api.request('GET', '/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'degraded');
  assert.equal(health.body.server.status, 'running');
  assert.equal(health.body.database.status, 'disconnected');
  assert.equal((await api.request('GET', '/auth/me')).status, 503);
});
