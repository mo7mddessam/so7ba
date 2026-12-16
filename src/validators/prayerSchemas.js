import { z } from 'zod';
import { REASON_KEYS } from '../constants/reasons.js';

export const logPrayerSchema = z
  .object({
    prayer: z.enum(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']),
    status: z.enum(['jamaa', 'alone', 'qadaa', 'missed', 'excused']),
    reason: z.enum(REASON_KEYS).optional(),
    reason_note: z.string().trim().max(300).optional(),
  })
  .refine(
    (data) => ['jamaa', 'qadaa', 'excused'].includes(data.status) || data.reason,
    { message: 'reason is required' }
  )
  .refine(
    (data) => data.status === 'jamaa' || data.reason !== 'other' || data.reason_note,
    { message: 'reason_note is required' }
  );
