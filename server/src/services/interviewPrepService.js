import { Application, IN_PROGRESS_STATUSES } from '../models/Application.js';
import { InterviewAnswer } from '../models/InterviewAnswer.js';
import { ApiError } from '../utils/ApiError.js';
import { FormReader, readToday } from '../utils/validation.js';

// Low on purpose: this is for interview answers, not for notes in general.
const MAX_ANSWERS = 20;
const MAX_INTERVIEWS = 10;

const notFound = () => new ApiError(404, 'We could not find that answer.');

const toPublic = ({ _id, question, answer, updatedAt }) => ({ id: String(_id), question, answer, updatedAt });

export async function getInterviewPrep(userId, query) {
  const [upcoming, answers] = await Promise.all([
    listUpcoming(userId, readToday(query.today)),
    InterviewAnswer.find({ user: userId }).sort({ createdAt: 1, _id: 1 }).lean(),
  ]);
  return { upcoming, answers: answers.map(toPublic) };
}

// Interviews from today on, soonest first. Then the ones that still need a date.
async function listUpcoming(userId, today) {
  const find = (filter) =>
    Application.find({ user: userId, ...filter }).sort({ interviewDate: 1, _id: 1 }).limit(MAX_INTERVIEWS)
      .select('company role interviewDate prepItems').lean();
  const [dated, undated] = await Promise.all([
    find({ status: { $in: IN_PROGRESS_STATUSES }, interviewDate: { $gte: today } }),
    find({ status: 'Interview', interviewDate: null }),
  ]);

  return [...dated, ...undated].slice(0, MAX_INTERVIEWS).map(({ _id, company, role, interviewDate, prepItems = [] }) => ({
    id: String(_id), company, role, interviewDate, prepDone: prepItems.filter((item) => item.done).length, prepTotal: prepItems.length,
  }));
}

function readAnswer(body) {
  const form = new FormReader(body);
  const values = {
    question: form.text('question', { label: 'Question', required: true, max: 200 }),
    answer: form.text('answer', { label: 'Answer', max: 1500 }),
  };
  form.throwIfInvalid();
  return values;
}

async function save(answer) {
  try {
    await answer.save();
  } catch (error) {
    // The unique index in InterviewAnswer.js caught a duplicate.
    if (error.code === 11000) {
      throw new ApiError(409, 'You already have this question.', { question: 'You already have this question.' });
    }
    throw error;
  }
  return toPublic(answer);
}

export async function createAnswer(userId, body) {
  const values = readAnswer(body);
  if ((await InterviewAnswer.countDocuments({ user: userId })) >= MAX_ANSWERS) {
    throw new ApiError(400, `You can save at most ${MAX_ANSWERS} answers. Remove one you no longer need first.`);
  }
  return save(new InterviewAnswer({ ...values, user: userId }));
}

export async function updateAnswer(userId, id, body) {
  const answer = await InterviewAnswer.findOne({ _id: id, user: userId });
  if (!answer) throw notFound();
  answer.set(readAnswer(body));
  return save(answer);
}

export async function deleteAnswer(userId, id) {
  const result = await InterviewAnswer.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw notFound();
}
