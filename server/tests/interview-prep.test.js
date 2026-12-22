import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

let api, asUser, asOther;
before(async () => {
  api = await startTestServer();
  [asUser, asOther] = await Promise.all([api.signUp('user@example.com'), api.signUp('other@example.com')]);
});
after(() => api?.stop());

const getPrep = async (as = asUser) => (await as('GET', '/interview-prep?today=2026-06-15')).body;
const add = (body, as = asUser) => as('POST', '/interview-prep/answers', body);
const question = 'Tell me about yourself';
let id;

test('a new user has nothing saved', async () => {
  assert.deepEqual(await getPrep(), { upcoming: [], answers: [] });
});

test('upcoming interviews show their own checklist progress', async () => {
  const apply = async (company, extra) => (await asUser('POST', '/applications', {
    company, role: 'Developer', appliedOn: '2026-06-01', status: 'Interview', ...extra,
  })).body.application.id;
  await apply('Later', { interviewDate: '2026-07-01' });
  const today = await apply('Today', { interviewDate: '2026-06-15', status: 'Assessment', notes: 'Private notes' });
  await apply('Past', { interviewDate: '2026-06-14' });
  await apply('No date');
  await apply('Closed', { interviewDate: '2026-06-20', status: 'Rejected' });
  await apply('Only applied', { status: 'Applied' });

  const { application } = (await asUser('POST', `/applications/${today}/prep`, { items: ['One', 'Two'] })).body;
  await asUser('PATCH', `/applications/${today}/prep/${application.prepItems[0].id}`, { done: true });

  const { upcoming } = await getPrep();
  assert.deepEqual(upcoming.map((item) => [item.company, item.interviewDate, item.prepDone, item.prepTotal]),
    [['Today', '2026-06-15', 1, 2], ['Later', '2026-07-01', 0, 0], ['No date', null, 0, 0]]);
  assert.deepEqual(Object.keys(upcoming[0]).sort(), ['company', 'id', 'interviewDate', 'prepDone', 'prepTotal', 'role']);
});

test('answers can be added, edited and deleted', async () => {
  const created = await add({ question: ` ${question} `, answer: 'Line 1\nLine 2', user: 'someone' });
  assert.equal(created.status, 201);
  id = created.body.answer.id;
  assert.deepEqual([created.body.answer.question, created.body.answer.answer], [question, 'Line 1\nLine 2']);

  const own = (await add({ question: 'Why a gap year?' })).body.answer; // an own question may be answered later
  assert.equal(own.answer, '');
  const edited = await asUser('PUT', `/interview-prep/answers/${own.id}`, { question: 'Why did you take a gap year?', answer: 'To learn' });
  assert.equal(edited.body.answer.question, 'Why did you take a gap year?');
  assert.deepEqual((await getPrep()).answers.map((item) => item.answer), ['Line 1\nLine 2', 'To learn']);

  assert.equal((await asUser('DELETE', `/interview-prep/answers/${own.id}`)).status, 204);
  assert.equal((await asUser('DELETE', `/interview-prep/answers/${own.id}`)).status, 404);
  assert.equal((await getPrep()).answers.length, 1);
});

test('invalid answers and repeated questions are refused', async () => {
  for (const [body, name] of [[{}, 'question'], [{ question: 'x'.repeat(201) }, 'question'], [{ question: 'Q', answer: 'x'.repeat(1501) }, 'answer'], [{ question: { $ne: 1 } }, 'question']]) {
    const response = await add(body);
    assert.equal(response.status, 400);
    assert.ok(response.body.error.fields[name]);
  }
  assert.equal((await add({ question: question.toUpperCase() })).status, 409);

  const quick = await Promise.all(Array.from({ length: 5 }, () => add({ question: 'Same time?' })));
  assert.deepEqual(quick.map((response) => response.status).sort(), [201, 409, 409, 409, 409]);
  const { answer } = quick.find((response) => response.status === 201).body;
  assert.equal((await asUser('PUT', `/interview-prep/answers/${answer.id}`, { question })).status, 409);
});

test('answers are private to their owner', async () => {
  assert.deepEqual(await getPrep(asOther), { upcoming: [], answers: [] });
  assert.equal((await asOther('PUT', `/interview-prep/answers/${id}`, { question: 'Hacked' })).status, 404);
  assert.equal((await asOther('DELETE', `/interview-prep/answers/${id}`)).status, 404);
  assert.equal((await add({ question }, asOther)).status, 201); // the same question is fine for someone else
  assert.equal((await getPrep()).answers[0].answer, 'Line 1\nLine 2');
  for (const [method, path] of [['GET', ''], ['POST', '/answers'], ['PUT', `/answers/${id}`], ['DELETE', `/answers/${id}`]]) {
    assert.equal((await api.request(method, `/interview-prep${path}`)).status, 401);
  }
});

test('at most 20 answers are kept', async () => {
  const { length } = (await getPrep()).answers;
  for (let i = length; i < 20; i += 1) assert.equal((await add({ question: `Question ${i}` })).status, 201);
  const { status, body } = await add({ question: 'One too many' });
  assert.equal(status, 400);
  assert.match(body.error.message, /at most 20/);
  assert.equal((await asUser('PUT', `/interview-prep/answers/${id}`, { question, answer: 'Still editable' })).status, 200);
});
