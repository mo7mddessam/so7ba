import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { getMe, updateMe, deleteMe } from '../controllers/userController.js';
import { validate } from '../middlewares/validate.js';
import { updateSchema, deleteSchema } from '../validators/userSchemas.js';
import * as image from '../controllers/imageController.js';
import { uploadImage } from '../middlewares/upload.js';
const router = Router();

router.use(authenticate);

router.patch('/me', validate(updateSchema), updateMe);
router.delete('/me', validate(deleteSchema), deleteMe);
router.get('/me', getMe);
router.put('/me/avatar', uploadImage, image.setAvatar);
router.get('/me/avatar', image.getAvatar);
export default router;
