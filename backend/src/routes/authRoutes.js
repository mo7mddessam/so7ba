import { Router } from 'express';
import { register, login,verify,resend } from '../controllers/userController.js';
import * as password from '../controllers/passwordController.js';
import { validate } from '../middlewares/validate.js';
import {
  loginLimiter, registerLimiter, forgotLimiter, resetLimiter,
} from '../middlewares/rateLimiters.js';
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendCodeSchema,
} from '../validators/userSchemas.js';
import { forgotSchema, resetSchema } from '../validators/passwordSchemas.js';
import { googleLogin } from '../services/googleService.js';

const router = Router();

router.post('/register', registerLimiter, validate(registerSchema), register);
router.post('/login', loginLimiter, validate(loginSchema), login);
router.post('/forgot-password', forgotLimiter, validate(forgotSchema), password.forgot);
router.post('/reset-password', resetLimiter, validate(resetSchema), password.reset);
router.post('/google', loginLimiter, async (req, res, next) => {
  try {
    res.json(await googleLogin(String(req.body?.idToken ?? '')));
  } catch (err) {
    next(err);
  }
});
router.post('/verify-email', loginLimiter, validate(verifyEmailSchema), verify);
router.post('/resend-code', loginLimiter, validate(resendCodeSchema), resend);
export default router;
