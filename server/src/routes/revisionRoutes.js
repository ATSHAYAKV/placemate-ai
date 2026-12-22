import { Router } from 'express';
import * as controller from '../controllers/revisionController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const revisionRoutes = Router();

revisionRoutes.param('id', requireValidId);
revisionRoutes.get('/', controller.list);
revisionRoutes.post('/', controller.create);
revisionRoutes.get('/subjects', controller.subjects); // must stay above /:id
revisionRoutes.get('/:id', controller.getOne);
revisionRoutes.put('/:id', controller.update);
revisionRoutes.patch('/:id/status', controller.changeStatus);
revisionRoutes.patch('/:id/date', controller.reschedule);
revisionRoutes.delete('/:id', controller.remove);
