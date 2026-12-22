import * as prep from '../services/interviewPrepService.js';

export async function get(req, res) {
  res.json(await prep.getInterviewPrep(req.user._id, req.query));
}

export async function createAnswer(req, res) {
  res.status(201).json({ answer: await prep.createAnswer(req.user._id, req.body) });
}

export async function updateAnswer(req, res) {
  res.json({ answer: await prep.updateAnswer(req.user._id, req.params.id, req.body) });
}

export async function removeAnswer(req, res) {
  await prep.deleteAnswer(req.user._id, req.params.id);
  res.status(204).end();
}
