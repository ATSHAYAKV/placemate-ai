import { Router } from 'express';
import * as controller from '../controllers/codingController.js';

export const codingRoutes = Router();

// There is no user id in these paths: they always act on the logged-in user.
codingRoutes.get('/', controller.get);
codingRoutes.put('/github', controller.saveGithub);
codingRoutes.post('/github/refresh', controller.refreshGithub);
codingRoutes.delete('/github', controller.removeGithub);
codingRoutes.put('/leetcode', controller.saveLeetcode);
codingRoutes.delete('/leetcode', controller.removeLeetcode);
