import { Router } from 'express';
import * as controller from '../controllers/resourceController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const resourceRoutes = Router();

resourceRoutes.param('id', requireValidId);
resourceRoutes.get('/', controller.list);
resourceRoutes.post('/', controller.create);
resourceRoutes.get('/topics', controller.topics); // must stay above /:id
resourceRoutes.get('/:id', controller.getOne);
resourceRoutes.put('/:id', controller.update);
resourceRoutes.patch('/:id/status', controller.changeStatus);
resourceRoutes.delete('/:id', controller.remove);
