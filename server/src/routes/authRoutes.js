import { Router } from 'express';
import { getCurrentUser, login, register } from '../controllers/authController.js';
import { authRateLimit } from '../middleware/authRateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

export const authRoutes = Router();

authRoutes.use(requireDatabase);
authRoutes.post('/register', authRateLimit, register);
authRoutes.post('/login', authRateLimit, login);
authRoutes.get('/me', requireAuth, getCurrentUser);
