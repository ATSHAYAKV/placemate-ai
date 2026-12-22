import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

// Slows down password guessing: 20 failed attempts per IP address every 15 minutes.
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => next(new ApiError(429, 'Too many attempts. Please wait 15 minutes and try again.')),
});
