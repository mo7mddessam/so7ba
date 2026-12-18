import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { myTree } from '../controllers/treeController.js';

const router = Router();
router.use(authenticate);

router.get('/me', myTree);

export default router;
