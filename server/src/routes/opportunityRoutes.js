import { Router } from 'express';
import * as controller from '../controllers/opportunityController.js';
import { requireValidId } from '../middleware/requireValidId.js';

export const opportunityRoutes = Router();

opportunityRoutes.param('id', requireValidId);
opportunityRoutes.get('/', controller.list);
opportunityRoutes.post('/', controller.create);
opportunityRoutes.get('/options', controller.options); // must stay above /:id
opportunityRoutes.get('/:id', controller.getOne);
opportunityRoutes.put('/:id', controller.update);
opportunityRoutes.patch('/:id/bookmark', controller.bookmark);
opportunityRoutes.delete('/:id', controller.remove);
