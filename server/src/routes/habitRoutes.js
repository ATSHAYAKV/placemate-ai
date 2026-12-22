import { Router } from 'express';
import * as controller from '../controllers/habitController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const habitRoutes = Router();

habitRoutes.param('id', requireValidId);

// These must stay above /:id
habitRoutes.get('/stats', controller.stats);
habitRoutes.put('/goal', controller.setGoal);
habitRoutes.get('/day/:date', controller.day);
habitRoutes.get('/week/:date', controller.week);
habitRoutes.get('/month/:month', controller.month);

habitRoutes.get('/', controller.list);
habitRoutes.post('/', controller.create);
habitRoutes.get('/:id', controller.getOne);
habitRoutes.put('/:id', controller.update);
habitRoutes.patch('/:id/status', controller.changeStatus);
habitRoutes.delete('/:id', controller.remove);

habitRoutes.put('/:id/records/:date', controller.saveRecord);
habitRoutes.delete('/:id/records/:date', controller.removeRecord);
