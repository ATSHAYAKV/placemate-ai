import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

let api;
before(async () => {
  process.env.ALLOW_REGISTRATION = 'false';
  api = await startTestServer();
});
after(() => api?.stop());

test('register returns 403 when registration is closed', async () => {
  const { status } = await api.request('POST', '/auth/register', {
    body: { name: 'A', email: 'a@example.com', password: 'long-enough' },
  });
  assert.equal(status, 403);
});
