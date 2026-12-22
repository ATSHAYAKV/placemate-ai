import { User } from '../models/User.js';
import { verifyToken } from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';

// Expects the header "Authorization: Bearer <token>" and sets req.user.
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in to continue.');

  let userId;
  try {
    userId = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(401, 'This account no longer exists.');

  req.user = user;
  next();
}
