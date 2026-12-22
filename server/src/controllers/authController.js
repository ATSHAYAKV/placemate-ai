import { env } from '../config/env.js';
import { loginUser, registerUser, toPublicUser } from '../services/authService.js';
import { createToken } from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';
import { validateLogin, validateRegistration } from '../utils/authValidation.js';

// Express 5 passes errors from async handlers to errorHandler, so no try/catch is needed.

export async function register(req, res) {
  if (!env.allowRegistration) {
    throw new ApiError(403, 'Registration is closed on this server.');
  }
  const user = await registerUser(validateRegistration(req.body));
  res.status(201).json({ token: createToken(user.id), user: toPublicUser(user) });
}

export async function login(req, res) {
  const user = await loginUser(validateLogin(req.body));
  res.json({ token: createToken(user.id), user: toPublicUser(user) });
}

export function getCurrentUser(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
