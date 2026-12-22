import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { startTestServer } from './helpers.js';

// A stand-in for GitHub, so the tests need no internet and can cause any failure.
let failure, requests;
const github = http.createServer((req, res) => {
  requests.push(req);
  const send = (status, body, headers) => res.writeHead(status, headers).end(typeof body === 'string' ? body : JSON.stringify(body));
  if (failure === 'hang up') return req.socket.destroy();
  if (failure) return send(failure.status, failure.body ?? {}, failure.headers);

  const [, , name, part] = req.url.split('?')[0].split('/');
  if (name === 'nobody') return send(404, { message: 'Not Found' });
  if (part === 'repos') {
    return send(200, [
      { name: 'dsa', full_name: `${name}/dsa`, description: null, language: 'Java', pushed_at: '2026-06-02T10:00:00Z' },
      { name: 'web', full_name: `${name}/web`, description: 'Site', language: null, pushed_at: '2026-06-01T10:00:00Z' },
    ]);
  }
  if (part === 'events') {
    const repo = { name: `${name}/dsa` };
    return send(200, [
      { type: 'PushEvent', repo, payload: { ref: 'refs/heads/main' }, created_at: '2026-06-02T10:00:00Z' },
      { type: 'SomethingNewEvent', repo, payload: {}, created_at: '2026-06-02T09:00:00Z' },
      ...Array.from({ length: 12 }, () => ({ type: 'PullRequestEvent', repo, payload: { action: 'opened' }, created_at: '2026-06-01T10:00:00Z' })),
    ]);
  }
  send(200, { login: name === 'asha' ? 'Asha' : name, public_repos: 2 });
});

let api, asUser, asOther;
before(async () => {
  await new Promise((resolve) => github.listen(0, '127.0.0.1', resolve));
  process.env.GITHUB_API_URL = `http://127.0.0.1:${github.address().port}`;
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
beforeEach(() => { failure = null; requests = []; });
after(async () => { await api?.stop(); github.closeAllConnections(); github.close(); });

const getProgress = async (as = asUser) => (await as('GET', '/coding')).body;
const leetcode = { profile: 'https://leetcode.com/u/asha_r/', easy: '40', medium: 25, hard: 5 };

test('a new user has no coding profiles', async () => {
  assert.deepEqual(await getProgress(), { github: null, leetcode: null });
  assert.equal((await asUser('POST', '/coding/github/refresh')).status, 404);
  assert.equal(requests.length, 0);
});

test('every coding route needs a login', async () => {
  const routes = [['GET', ''], ['PUT', '/github'], ['POST', '/github/refresh'], ['DELETE', '/github'], ['PUT', '/leetcode'], ['DELETE', '/leetcode']];
  for (const [method, path] of routes) assert.equal((await api.request(method, `/coding${path}`)).status, 401, method + path);
});

test('invalid GitHub profiles are refused before GitHub is asked', async () => {
  const invalid = ['', 'two words', '-asha', 'a'.repeat(40), '../users', 'https://github.com', 'https://github.com/asha/dsa',
    'https://example.com/asha', 'https://github.com.example.com/asha', 'https://github.com@example.com/asha',
    'https://github.com:8080/asha', 'javascript:alert(1)', 'https://github.com/a%2Fb', { $ne: null }];
  for (const profile of invalid) {
    const { status, body } = await asUser('PUT', '/coding/github', { profile });
    assert.equal(status, 400, String(profile));
    assert.ok(body.error.fields.profile);
  }
  assert.equal(requests.length, 0);
});

test('saving a GitHub profile fetches its public data without credentials', async () => {
  const { status, body } = await asUser('PUT', '/coding/github', { profile: ' https://www.github.com/asha/?tab=repositories ' });
  assert.equal(status, 200);
  assert.equal(body.warning, null);
  assert.equal(body.github.username, 'Asha');
  assert.equal(body.github.profileUrl, 'https://github.com/Asha');
  assert.equal(body.github.publicRepos, 2);
  assert.deepEqual(body.github.repos.map((repo) => [repo.name, repo.url, repo.language, repo.description]),
    [['dsa', 'https://github.com/asha/dsa', 'Java', ''], ['web', 'https://github.com/asha/web', '', 'Site']]);
  assert.deepEqual(body.github.activity.slice(0, 2).map((item) => [item.text, item.repo]),
    [['Pushed to main', 'asha/dsa'], ['Pull request opened', 'asha/dsa']]);
  assert.equal(body.github.activity.length, 10);
  assert.ok(Date.now() - Date.parse(body.github.syncedAt) < 10_000);
  assert.deepEqual((await getProgress()).github, body.github);

  assert.equal(requests.length, 3);
  for (const { headers } of requests) assert.deepEqual([headers.authorization, headers.cookie], [undefined, undefined]);

  for (const profile of ['asha', 'github.com/asha', 'http://github.com/asha/']) {
    assert.equal((await asUser('PUT', '/coding/github', { profile })).status, 200, profile);
  }
});

test('a failed refresh explains why and keeps the earlier data', async () => {
  const earlier = (await getProgress()).github;
  const reset = String(Math.floor(Date.now() / 1000) + 600);
  const cases = [
    ['hang up', 502, /could not be reached/],
    [{ status: 500 }, 502, /not available/],
    [{ status: 200, body: 'not json' }, 502, /could not be reached/],
    [{ status: 200, body: {} }, 502, /unexpected answer/],
    [{ status: 404 }, 404, /no public profile/],
    [{ status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': reset } }, 429, /in about 10 minutes/],
    [{ status: 429 }, 429, /try again later/],
  ];
  for (const [problem, status, message] of cases) {
    failure = problem;
    const response = await asUser('POST', '/coding/github/refresh');
    assert.equal(response.status, status);
    assert.match(response.body.error.message, message);
    assert.deepEqual((await getProgress()).github, earlier);
  }

  failure = null;
  const { body } = await asUser('POST', '/coding/github/refresh');
  assert.ok(body.github.syncedAt > earlier.syncedAt);
});

test('changing the GitHub profile while GitHub is unavailable', async () => {
  const earlier = (await getProgress()).github;
  failure = { status: 500 };

  const same = (await asUser('PUT', '/coding/github', { profile: 'ASHA' })).body;
  assert.match(same.warning, /not available/);
  assert.deepEqual(same.github, earlier);

  // Another account must not show the data of the previous one
  const { github: changed } = (await asUser('PUT', '/coding/github', { profile: 'someone' })).body;
  assert.deepEqual([changed.username, changed.publicRepos, changed.repos, changed.activity, changed.syncedAt], ['someone', 0, [], [], null]);

  failure = null;
  assert.equal((await asUser('POST', '/coding/github/refresh')).body.github.repos.length, 2);
});

test('an unknown GitHub username is refused and changes nothing', async () => {
  const earlier = await getProgress();
  const { status, body } = await asUser('PUT', '/coding/github', { profile: 'nobody' });
  assert.equal(status, 400);
  assert.match(body.error.fields.profile, /no public profile/);
  assert.deepEqual(await getProgress(), earlier);
});

test('LeetCode progress is saved by hand and never fetched', async () => {
  const { status, body } = await asUser('PUT', '/coding/leetcode', { ...leetcode, total: 999, password: 'x' });
  assert.equal(status, 200);
  const { updatedAt, ...saved } = body.leetcode;
  assert.deepEqual(saved, { username: 'asha_r', profileUrl: 'https://leetcode.com/u/asha_r/', easy: 40, medium: 25, hard: 5, total: 70 });
  assert.ok(Date.now() - Date.parse(updatedAt) < 10_000);
  assert.equal(requests.length, 0);

  for (const profile of ['asha_r', 'leetcode.com/asha_r', 'https://leetcode.com/asha_r/']) {
    assert.equal((await asUser('PUT', '/coding/leetcode', { ...leetcode, profile })).body.leetcode.username, 'asha_r');
  }
  assert.equal((await getProgress()).github.username, 'someone'); // not affected
});

test('invalid LeetCode progress is refused', async () => {
  for (const profile of ['', 'two words', 'leetcode.com', 'https://leetcode.com/', 'https://leetcode.com/problemset/',
    'https://leetcode.com/problems/two-sum', 'https://example.com/u/asha', 'https://leetcode.com.example.com/u/asha']) {
    assert.ok((await asUser('PUT', '/coding/leetcode', { ...leetcode, profile })).body.error?.fields.profile, profile);
  }
  const { status, body } = await asUser('PUT', '/coding/leetcode', { profile: 'asha', easy: '', medium: -1, hard: 1.5 });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(body.error.fields), ['easy', 'medium', 'hard']);
  assert.equal((await getProgress()).leetcode.total, 70);
});

test('coding progress is private to its owner', async () => {
  assert.deepEqual(await getProgress(asOther), { github: null, leetcode: null });
  const mine = await getProgress();
  await asOther('PUT', '/coding/github', { profile: 'other', user: 'someone-else' });
  await asOther('PUT', '/coding/leetcode', { ...leetcode, profile: 'other' });
  await asOther('DELETE', '/coding/github');
  await asOther('DELETE', '/coding/leetcode');
  assert.deepEqual(await getProgress(), mine);
});

test('the dashboard shows a short version, and removing clears it', async () => {
  const { coding } = (await asUser('GET', '/dashboard')).body;
  assert.equal(coding.github.publicRepos, 2);
  assert.equal(coding.github.activity.length, 3);
  assert.equal(coding.github.repos, undefined);
  assert.equal(coding.leetcode.total, 70);

  assert.equal((await asUser('DELETE', '/coding/github')).status, 204);
  assert.equal((await getProgress()).leetcode.total, 70);
  assert.equal((await asUser('DELETE', '/coding/leetcode')).status, 204);
  assert.deepEqual(await getProgress(), { github: null, leetcode: null });
});
