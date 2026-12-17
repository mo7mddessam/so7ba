import { z } from 'zod';

export const quranSchema = z.object({ pages: z.number().int().min(0).max(604) });
