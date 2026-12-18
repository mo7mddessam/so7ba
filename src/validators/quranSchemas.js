import { z } from 'zod';

export const quranSchema = z.object({ done: z.boolean() }).strict();
