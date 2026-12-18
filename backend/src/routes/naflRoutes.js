import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { naflSchema } from '../validators/naflSchemas.js';
import { log, remove, today } from '../controllers/naflController.js';

const router = Router();

router.use(authenticate);

router.get('/today', today);
router.post('/', validate(naflSchema), log);
router.delete('/', validate(naflSchema), remove);

export default router;
