import { z } from 'zod';

export const duaSchema = z.object({ text: z.string().trim().min(2).max(300) });
export const duaParamsSchema = z.object({
  groupId: z.string().uuid(),
  duaId: z.string().uuid(),
});
