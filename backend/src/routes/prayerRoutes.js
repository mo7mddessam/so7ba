import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { logPrayerSchema } from '../validators/prayerSchemas.js';
import { log, todayList, groupToday, times } from '../controllers/prayerController.js';

const router = Router();

router.use(authenticate);
router.post('/', validate(logPrayerSchema), log);
router.get('/today', todayList);
router.get('/times', times);
router.get('/group/:groupId', groupToday);

export default router;
