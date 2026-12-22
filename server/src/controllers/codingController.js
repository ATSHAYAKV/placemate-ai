import * as coding from '../services/codingService.js';

export async function get(req, res) {
  res.json(await coding.getCodingProgress(req.user._id));
}

export async function saveGithub(req, res) {
  res.json(await coding.saveGithub(req.user._id, req.body));
}

export async function refreshGithub(req, res) {
  res.json({ github: await coding.refreshGithub(req.user._id) });
}

export async function removeGithub(req, res) {
  await coding.removeGithub(req.user._id);
  res.status(204).end();
}

export async function saveLeetcode(req, res) {
  res.json({ leetcode: await coding.saveLeetcode(req.user._id, req.body) });
}

export async function removeLeetcode(req, res) {
  await coding.removeLeetcode(req.user._id);
  res.status(204).end();
}
