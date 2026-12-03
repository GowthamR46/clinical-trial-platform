import { z } from 'zod'

export const TRIAL_PHASES = ['PHASE_1', 'PHASE_2', 'PHASE_3', 'PHASE_4'] as const
export const TRIAL_STATUSES = ['PLANNED', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED'] as const

export const createTrialSchema = z.object({
  name: z.string().trim().min(1, 'Trial name is required').max(200),
  description: z.string().trim().max(2000).optional(),
  sponsor: z.string().trim().min(1, 'Sponsor is required').max(200),
  phase: z.enum(TRIAL_PHASES),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  trialManagerId: z.string().min(1).optional(),
})

export const updateTrialSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  sponsor: z.string().trim().min(1).max(200).optional(),
  phase: z.enum(TRIAL_PHASES).optional(),
  status: z.enum(TRIAL_STATUSES).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  trialManagerId: z.string().min(1).optional(),
})

export const listTrialsQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(TRIAL_STATUSES).optional(),
  phase: z.enum(TRIAL_PHASES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const trialIdParamSchema = z.object({
  id: z.string().min(1, 'Trial id is required'),
})

export type CreateTrialInput = z.infer<typeof createTrialSchema>
export type UpdateTrialInput = z.infer<typeof updateTrialSchema>
export type ListTrialsQuery = z.infer<typeof listTrialsQuerySchema>
