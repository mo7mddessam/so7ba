import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { list, read, readAll } from '../controllers/notificationController.js';

const router = Router();
router.use(authenticate);

router.get('/', list);
router.post('/read-all', readAll);
router.post('/:id/read', read);

export default router;
