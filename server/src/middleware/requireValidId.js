import { ApiError } from '../utils/ApiError.js';
import { isValidId } from '../utils/validation.js';

// Use with router.param('id', requireValidId).
export function requireValidId(req, res, next, id) {
  if (!isValidId(id)) throw new ApiError(404, 'We could not find that item.');
  next();
}
