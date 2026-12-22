import * as resources from '../services/resourceService.js';

export async function list(req, res) {
  res.json(await resources.listResources(req.user._id, req.query));
}

export async function topics(req, res) {
  res.json({ items: await resources.listTopics(req.user._id) });
}

export async function getOne(req, res) {
  res.json({ resource: await resources.getResource(req.user._id, req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ resource: await resources.createResource(req.user._id, req.body) });
}

export async function update(req, res) {
  res.json({ resource: await resources.updateResource(req.user._id, req.params.id, req.body) });
}

export async function changeStatus(req, res) {
  res.json({ resource: await resources.updateResourceStatus(req.user._id, req.params.id, req.body) });
}

export async function remove(req, res) {
  await resources.deleteResource(req.user._id, req.params.id);
  res.status(204).end();
}
