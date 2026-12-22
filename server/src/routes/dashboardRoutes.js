import { Router } from 'express';
import { summary } from '../controllers/dashboardController.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/', summary);
