import { z } from 'zod'

export const STAFF_ROLES = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

export const createUserSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  // Admin-created accounts are always staff. Patients self-register via /auth/register.
  role: z.enum(STAFF_ROLES),
})

export const updateUserSchema = z.object({
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
  role: z.enum(STAFF_ROLES).optional(),
  isActive: z.boolean().optional(),
})

export const listUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR', 'PATIENT']).optional(),
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const userIdParamSchema = z.object({
  id: z.string().min(1, 'User id is required'),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>
