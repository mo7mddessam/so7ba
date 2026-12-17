import { rateLimit } from 'express-rate-limit';

const make = (minutes, limit, options = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: `محاولات كتير، جرب تاني بعد ${minutes} دقيقة` },
    ...options,
  });

export const globalLimiter = make(15, 300);
export const loginLimiter = make(15, 5, { skipSuccessfulRequests: true });
export const registerLimiter = make(60, 10);
export const forgotLimiter = make(15, 3);
export const resetLimiter = make(15, 10, { skipSuccessfulRequests: true });
