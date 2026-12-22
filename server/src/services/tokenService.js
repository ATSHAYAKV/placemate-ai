import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALGORITHM = 'HS256';

export function createToken(userId) {
  return jwt.sign({}, env.jwtSecret, { subject: String(userId), expiresIn: '7d', algorithm: ALGORITHM });
}

// Returns the user id, or throws if the token is invalid or expired.
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] }).sub;
}
