import { z } from 'zod';

export const vacationSchema = z.object({ days: z.number().int().min(1).max(365) });
export const vacationSettingsSchema = z.object({
  max_vacation_days: z.number().int().min(0).max(365),
});
