import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { groupsRanking, membersRanking } from '../services/leaderboardService.js';

const router = Router();
router.use(authenticate);

router.get('/groups', async (req, res, next) => {
  try {
    res.json(await groupsRanking());
  } catch (err) {
    next(err);
  }
});

router.get('/groups/:groupId', async (req, res, next) => {
  try {
    res.json(await membersRanking(req.user.id, req.params.groupId));
  } catch (err) {
    next(err);
  }
});

export default router;
