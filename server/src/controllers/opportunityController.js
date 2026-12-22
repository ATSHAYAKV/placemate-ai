import * as opportunities from '../services/opportunityService.js';

export async function list(req, res) {
  res.json(await opportunities.listOpportunities(req.user._id, req.query));
}

export async function options(req, res) {
  res.json({ items: await opportunities.listOpportunityOptions(req.user._id) });
}

export async function getOne(req, res) {
  res.json({ opportunity: await opportunities.getOpportunity(req.user._id, req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ opportunity: await opportunities.createOpportunity(req.user._id, req.body) });
}

export async function update(req, res) {
  res.json({ opportunity: await opportunities.updateOpportunity(req.user._id, req.params.id, req.body) });
}

export async function bookmark(req, res) {
  res.json({ opportunity: await opportunities.setBookmark(req.user._id, req.params.id, req.body) });
}

export async function remove(req, res) {
  await opportunities.deleteOpportunity(req.user._id, req.params.id);
  res.status(204).end();
}
