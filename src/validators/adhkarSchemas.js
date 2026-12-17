import { z } from 'zod';

export const adhkarSchema = z
  .object({
    morning: z.boolean().optional(),
    evening: z.boolean().optional(),
  })
  .strict()
  .refine((b) => b.morning !== undefined || b.evening !== undefined, {
    message: 'morning or evening is required',
  });
