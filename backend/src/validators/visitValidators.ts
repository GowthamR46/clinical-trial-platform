import { z } from 'zod'

export const VISIT_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'CANCELLED'] as const

export const createVisitSchema = z.object({
  trialPatientId: z.string().min(1, 'Enrollment id is required'),
  name: z.string().trim().min(1, 'Visit name is required').max(200),
  scheduledDate: z.coerce.date(),
  notes: z.string().trim().max(2000).optional(),
})

export const updateVisitSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  scheduledDate: z.coerce.date().optional(),
  actualDate: z.coerce.date().optional(),
  status: z.enum(VISIT_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
})

export const listVisitsQuerySchema = z.object({
  trialPatientId: z.string().optional(),
  status: z.enum(VISIT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const visitIdParamSchema = z.object({
  id: z.string().min(1, 'Visit id is required'),
})

export type CreateVisitInput = z.infer<typeof createVisitSchema>
export type UpdateVisitInput = z.infer<typeof updateVisitSchema>
export type ListVisitsQuery = z.infer<typeof listVisitsQuerySchema>
