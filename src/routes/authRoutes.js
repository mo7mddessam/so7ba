import { Router } from 'express';
import { register, login } from '../controllers/userController.js';
import * as password from '../controllers/passwordController.js';
import { validate } from '../middlewares/validate.js';
import {
  loginLimiter, registerLimiter, forgotLimiter, resetLimiter,
} from '../middlewares/rateLimiters.js';
import { registerSchema, loginSchema } from '../validators/userSchemas.js';
import { forgotSchema, resetSchema } from '../validators/passwordSchemas.js';

const router = Router();

router.post('/register', registerLimiter, validate(registerSchema), register);
router.post('/login', loginLimiter, validate(loginSchema), login);
router.post('/forgot-password', forgotLimiter, validate(forgotSchema), password.forgot);
router.post('/reset-password', resetLimiter, validate(resetSchema), password.reset);

export default router;
