import { Router } from 'express';
import { update } from '../controllers/profileController.js';

export const profileRoutes = Router();

profileRoutes.put('/', update);
