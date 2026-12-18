import { rateLimit } from 'express-rate-limit';

const isProd = process.env.NODE_ENV === 'production';

const make = (minutes, limit, options = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: `محاولات كتير، جرب تاني بعد ${minutes} دقيقة` },
    ...options,
  });

export const globalLimiter = make(15, 1500, { skip: () => !isProd });
export const loginLimiter = make(15, isProd ? 10 : 200, { skipSuccessfulRequests: true });
export const registerLimiter = make(60, isProd ? 10 : 200);
export const forgotLimiter = make(15, isProd ? 3 : 100);
export const resetLimiter = make(15, isProd ? 10 : 100, { skipSuccessfulRequests: true });
