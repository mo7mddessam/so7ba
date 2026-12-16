import { z } from 'zod';
import { NAFL_TYPES } from '../constants/nawafil.js';

export const naflSchema = z.object({
  type: z.enum(NAFL_TYPES),
});
