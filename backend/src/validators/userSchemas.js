import { z } from 'zod';

export const registerSchema = z.object({
  display_name: z.string().min(1).max(50),
  email: z.string().email(),
  password: z.string().min(8),
  gender: z.enum(['male', 'female']),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const updateSchema = z.object({
  display_name: z.string().min(1).max(50).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  current_password: z.string().optional(),
  gender: z.enum(['male', 'female']).optional(),
});

export const deleteSchema = z.object({
  password: z.string().min(1),
});

export const createGroupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).optional(),
});

export const updateGroupSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(300).optional(),
});
export const joinGroupSchema = z.object({
  invite_code: z.string().trim().min(1).max(12),
});
export const setRoleSchema = z.object({
  role: z.enum(['admin', 'member']),
});
export const groupParamsSchema = z.object({
  groupId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  requestId: z.string().uuid().optional(),
  penaltyId: z.string().uuid().optional(),
});
export const penaltySettingsSchema = z.object({
  penalty_amount: z.number().int().positive().nullable().optional(),
  penalty_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  penalties_public: z.boolean().optional(),
  penalize_alone: z.boolean().optional(),
  penalize_unlogged: z.boolean().optional(),
});
export const excuseSchema = z.object({ excuse: z.string().trim().min(3).max(300) });
export const reviewSchema = z.object({ accept: z.boolean() });
export const previewSchema = z.object({
  invite_code: z.string().trim().min(1).max(12),
});
export const verifyEmailSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
});
export const resendCodeSchema = z.object({ email: z.string().email() });
