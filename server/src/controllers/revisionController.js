import * as revisions from '../services/revisionService.js';

export async function list(req, res) {
  res.json(await revisions.listRevisions(req.user._id, req.query));
}

export async function subjects(req, res) {
  res.json({ items: await revisions.listSubjects(req.user._id) });
}

export async function topics(req, res) {
  res.json({ items: await revisions.listTopicNames(req.user._id) });
}

export async function createMany(req, res) {
  res.status(201).json(await revisions.createRevisions(req.user._id, req.body));
}

export async function getOne(req, res) {
  res.json({ revision: await revisions.getRevision(req.user._id, req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ revision: await revisions.createRevision(req.user._id, req.body) });
}

export async function update(req, res) {
  res.json({ revision: await revisions.updateRevision(req.user._id, req.params.id, req.body) });
}

export async function changeStatus(req, res) {
  res.json({ revision: await revisions.updateRevisionStatus(req.user._id, req.params.id, req.body) });
}

export async function reschedule(req, res) {
  res.json({ revision: await revisions.rescheduleRevision(req.user._id, req.params.id, req.body) });
}

export async function remove(req, res) {
  await revisions.deleteRevision(req.user._id, req.params.id);
  res.status(204).end();
}
