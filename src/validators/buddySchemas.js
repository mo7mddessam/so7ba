import { z } from 'zod';

export const buddyParamsSchema = z.object({
  groupId: z.string().uuid(),
  userId: z.string().uuid(),
});
