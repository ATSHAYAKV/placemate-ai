import { getDatabaseStatus } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

export function requireDatabase(req, res, next) {
  if (getDatabaseStatus() !== 'connected') {
    throw new ApiError(503, 'The database is not available right now. Please try again shortly.');
  }
  next();
}
