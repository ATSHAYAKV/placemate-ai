import * as applications from '../services/applicationService.js';

export async function list(req, res) {
  res.json(await applications.listApplications(req.user._id, req.query));
}

export async function getOne(req, res) {
  res.json({ application: await applications.getApplication(req.user._id, req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ application: await applications.createApplication(req.user._id, req.body) });
}

export async function update(req, res) {
  res.json({ application: await applications.updateApplication(req.user._id, req.params.id, req.body) });
}

export async function changeStatus(req, res) {
  res.json({ application: await applications.updateStatus(req.user._id, req.params.id, req.body) });
}

export async function remove(req, res) {
  await applications.deleteApplication(req.user._id, req.params.id);
  res.status(204).end();
}
