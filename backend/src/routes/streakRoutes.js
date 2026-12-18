import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { myStreak, shield } from '../controllers/streakController.js';

const router = Router();
router.use(authenticate);

router.get('/me', myStreak);
router.post('/shield', shield);

export default router;
