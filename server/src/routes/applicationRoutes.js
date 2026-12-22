import { Router } from 'express';
import * as controller from '../controllers/applicationController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const applicationRoutes = Router();

applicationRoutes.param('id', requireValidId);
applicationRoutes.param('itemId', requireValidId);
applicationRoutes.get('/', controller.list);
applicationRoutes.post('/', controller.create);
applicationRoutes.get('/:id', controller.getOne);
applicationRoutes.put('/:id', controller.update);
applicationRoutes.patch('/:id/status', controller.changeStatus);
applicationRoutes.delete('/:id', controller.remove);

// Interview checklist
applicationRoutes.post('/:id/prep', controller.addPrepItems);
applicationRoutes.patch('/:id/prep/:itemId', controller.setPrepItemDone);
applicationRoutes.delete('/:id/prep/:itemId', controller.removePrepItem);
