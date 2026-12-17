import { Router } from 'express';
import { register, login } from '../controllers/userController.js';
import { validate } from '../middlewares/validate.js';
import { loginLimiter, registerLimiter } from '../middlewares/rateLimiters.js';
import { registerSchema, loginSchema } from '../validators/userSchemas.js';

const router = Router();

router.post('/register', registerLimiter, validate(registerSchema), register);
router.post('/login', loginLimiter, validate(loginSchema), login);

export default router;
