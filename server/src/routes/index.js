import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { applicationRoutes } from './applicationRoutes.js';
import { authRoutes } from './authRoutes.js';
import { codingRoutes } from './codingRoutes.js';
import { dashboardRoutes } from './dashboardRoutes.js';
import { habitRoutes } from './habitRoutes.js';
import { interviewPrepRoutes } from './interviewPrepRoutes.js';
import { opportunityRoutes } from './opportunityRoutes.js';
import { profileRoutes } from './profileRoutes.js';
import { resourceRoutes } from './resourceRoutes.js';
import { revisionRoutes } from './revisionRoutes.js';

// Everything here is served under /api/v1. New modules add their router below.
export const apiRoutes = Router();

apiRoutes.get('/health', getHealth);
apiRoutes.use('/auth', authRoutes);

// Everything below needs a logged-in user. Controllers can rely on req.user.
const loggedIn = [requireDatabase, requireAuth];
apiRoutes.use('/profile', loggedIn, profileRoutes);
apiRoutes.use('/opportunities', loggedIn, opportunityRoutes);
apiRoutes.use('/applications', loggedIn, applicationRoutes);
apiRoutes.use('/resources', loggedIn, resourceRoutes);
apiRoutes.use('/revisions', loggedIn, revisionRoutes);
apiRoutes.use('/habits', loggedIn, habitRoutes);
apiRoutes.use('/coding', loggedIn, codingRoutes);
apiRoutes.use('/interview-prep', loggedIn, interviewPrepRoutes);
apiRoutes.use('/dashboard', loggedIn, dashboardRoutes);
