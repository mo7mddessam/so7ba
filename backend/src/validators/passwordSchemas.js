import { z } from 'zod';

const email = z.string().trim().email();

export const forgotSchema = z.object({ email });

export const resetSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(8).max(72),
});
