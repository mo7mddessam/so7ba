import { z } from 'zod';

export const challengeSchema = z
  .object({
    fasting: z.enum(['tatawu', 'qadaa']).nullable().optional(),
    sadaqa: z.boolean().optional(),
  })
  .strict()
  .refine((b) => b.fasting !== undefined || b.sadaqa !== undefined, {
    message: 'fasting or sadaqa is required',
  });
