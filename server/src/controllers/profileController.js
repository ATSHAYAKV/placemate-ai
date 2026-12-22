import { toPublicUser } from '../services/authService.js';
import { updateProfile } from '../services/profileService.js';

export async function update(req, res) {
  res.json({ user: toPublicUser(await updateProfile(req.user, req.body)) });
}
