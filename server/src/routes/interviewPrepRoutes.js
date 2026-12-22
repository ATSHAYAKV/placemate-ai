import { Router } from 'express';
import * as controller from '../controllers/interviewPrepController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const interviewPrepRoutes = Router();

interviewPrepRoutes.param('id', requireValidId);
interviewPrepRoutes.get('/', controller.get);
interviewPrepRoutes.post('/answers', controller.createAnswer);
interviewPrepRoutes.put('/answers/:id', controller.updateAnswer);
interviewPrepRoutes.delete('/answers/:id', controller.removeAnswer);
